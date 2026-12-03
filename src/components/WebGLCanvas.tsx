"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { usePathname } from "next/navigation";
import { useSite } from "@/context/SiteContext";
import { WORK_PROJECTS } from "@/data/projects";

// 3D Cylindrical / Curved-Screen Scroll Warp Vertex Shader
const CARD_VERTEX_SHADER = /* glsl */ `
  uniform float uVelocity;
  uniform vec2 uViewport;
  uniform vec2 uMouseNdc;
  uniform float uHover;
  varying vec2 vUv;
  varying float vBend;

  void main() {
    vUv = uv;

    // Transform local unit plane vertex into world pixel space (centered at 0,0)
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    // Normalized screen coordinates [-1, 1]
    float screenX = worldPos.x / max(1.0, uViewport.x * 0.5);
    float screenY = worldPos.y / max(1.0, uViewport.y * 0.5);

    // Smooth curved-screen intensity driven by scroll velocity
    float vel = clamp(uVelocity * 0.028, -1.25, 1.25);
    float absVel = abs(vel);

    // 1. Cylindrical 3D curved screen depth (bends edges into Z like a curved monitor / cylinder)
    float radialCurve = (screenY * screenY * 0.72 + screenX * screenX * 0.28);
    worldPos.z -= radialCurve * absVel * 260.0;

    // 2. Vertical arc / wave bow following scroll direction
    worldPos.y += cos(screenX * 1.35) * vel * 52.0;

    // 3. Signature edge flare / pinch along Y (matches haoqi.design curved card silhouettes!)
    float pinch = 1.0 - screenY * vel * 0.145 + (screenY * screenY) * absVel * 0.06;
    worldPos.x *= pinch;

    // 4. Subtle 3D tilt toward mouse when hovered
    if (uHover > 0.001) {
      vec2 localOffset = (uv - 0.5);
      worldPos.z += uHover * 24.0;
      worldPos.z += (localOffset.x * uMouseNdc.x + localOffset.y * uMouseNdc.y) * uHover * 36.0;
    }

    vBend = absVel;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

// Halftone Square-Grid Wipe + Subtle Chromatic RGB Shift on fast scroll
const CARD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTex1;
  uniform sampler2D uTex2;
  uniform float uHover;
  uniform vec2 uMouseUv;
  varying vec2 vUv;
  varying float vBend;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec4 sampleWithRgbShift(sampler2D tex, vec2 uv, float shift) {
    if (shift < 0.0004) return texture2D(tex, uv);
    float r = texture2D(tex, uv + vec2(0.0, shift)).r;
    float g = texture2D(tex, uv).g;
    float b = texture2D(tex, uv - vec2(0.0, shift)).b;
    float a = texture2D(tex, uv).a;
    return vec4(r, g, b, a);
  }

  void main() {
    float rgbShift = min(0.006, vBend * 0.0045);
    vec4 c1 = sampleWithRgbShift(uTex1, vUv, rgbShift);
    vec4 c2 = sampleWithRgbShift(uTex2, vUv, rgbShift);

    if (uHover <= 0.001) {
      gl_FragColor = c1;
      return;
    }
    if (uHover >= 0.999) {
      gl_FragColor = c2;
      return;
    }

    // Circular radial halftone square-grid wipe expanding outward from cursor (matches haoqi.design)
    vec2 gridCount = vec2(26.0, 18.0);
    vec2 cellId = floor(vUv * gridCount);
    vec2 cellCenter = (cellId + 0.5) / gridCount;
    vec2 cellUv = fract(vUv * gridCount) - 0.5;
    float aspect = gridCount.x / gridCount.y;
    vec2 diff = (cellCenter - uMouseUv) * vec2(aspect, 1.0);
    float radialDist = length(diff);
    float noise = hash21(cellId) * 0.12;
    float progress = uHover * 1.65 - (radialDist + noise);
    float cellRadius = clamp(progress * 1.45, 0.0, 0.55);
    float dist = max(abs(cellUv.x), abs(cellUv.y));
    float mask = step(dist, cellRadius);

    gl_FragColor = mix(c1, c2, mask);
  }
`;

// Ping-Pong Fluid Velocity Trail Shader (for Hero & Footer liquid-smudge mouse wake)
const WAKE_UPDATE_FRAG = /* glsl */ `
  uniform sampler2D uPrev;
  uniform vec2 uMouseUv;
  uniform vec2 uMouseDelta;
  uniform float uAspect;
  uniform float uActive;
  varying vec2 vUv;

  void main() {
    // Soft 4-tap diffusion + exponential decay (~0.35s relaxation)
    vec2 texel = vec2(1.0 / 256.0);
    vec4 prev = texture2D(uPrev, vUv) * 0.6
              + (texture2D(uPrev, vUv + vec2(texel.x, 0.0))
              +  texture2D(uPrev, vUv - vec2(texel.x, 0.0))
              +  texture2D(uPrev, vUv + vec2(0.0, texel.y))
              +  texture2D(uPrev, vUv - vec2(0.0, texel.y))) * 0.1;

    vec2 vel = (prev.rg - 0.5) * 0.915;
    float energy = prev.b * 0.915;

    if (uActive > 0.5) {
      vec2 d = (vUv - uMouseUv) * vec2(uAspect, 1.0);
      float radius = 0.095;
      float brush = exp(-dot(d, d) / (radius * radius));
      vec2 impulse = clamp(uMouseDelta * 6.5, -0.45, 0.45);
      vel = clamp(vel + impulse * brush, -0.5, 0.5);
      energy = clamp(energy + length(impulse) * brush * 2.2, 0.0, 1.0);
    }

    gl_FragColor = vec4(vel + 0.5, energy, 1.0);
  }
`;

// Fullscreen Composite Shader: applies liquid-glass refractive displacement wake to Hero/Footer 3D scene
const FLUID_COMPOSITE_FRAG = /* glsl */ `
  uniform sampler2D uScene;
  uniform sampler2D uWake;
  varying vec2 vUv;

  void main() {
    vec4 wake = texture2D(uWake, vUv);
    vec2 disp = (wake.rg - 0.5) * 2.0;
    float energy = wake.b;

    vec2 offset = disp * 0.135;
    float r = texture2D(uScene, clamp(vUv - offset * 1.12, 0.001, 0.999)).r;
    float g = texture2D(uScene, clamp(vUv - offset * 1.00, 0.001, 0.999)).g;
    float b = texture2D(uScene, clamp(vUv - offset * 0.88, 0.001, 0.999)).b;
    float a = texture2D(uScene, clamp(vUv - offset, 0.001, 0.999)).a;

    // Subtle liquid refractive sheen along strong wake ridges
    vec3 col = vec3(r, g, b) + vec3(0.08, 0.18, 0.42) * energy * 0.28;
    gl_FragColor = vec4(col, a);
  }
`;

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Procedural Studio Softbox Environment Map so glass tubing has crisp curved reflections
function createStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#071342");

  // Long studio softbox light strips (produces curved glass tube highlight streaks)
  const makeStrip = (
    color: string,
    w: number,
    h: number,
    pos: [number, number, number],
    rot: [number, number, number]
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  makeStrip("#ffffff", 14, 2.2, [0, 7, 6], [Math.PI / 3, 0, 0]);
  makeStrip("#c8ddff", 12, 1.8, [-8, 3, 4], [0, Math.PI / 2.4, 0.2]);
  makeStrip("#a5f3fc", 10, 1.5, [8, -2, 5], [0, -Math.PI / 2.5, -0.3]);
  makeStrip("#818cf8", 14, 3.0, [0, -7, 4], [-Math.PI / 3, 0, 0]);
  makeStrip("#ffffff", 6, 1.2, [3, 5, -6], [0, Math.PI, 0.4]);
  makeStrip("#e0e7ff", 5, 1.2, [-4, -4, -6], [0, Math.PI, -0.4]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

// Create a 4-point specular star glint texture for glass sparkles
function createSparkleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.22, "rgba(215,232,255,0.85)");
  grad.addColorStop(0.55, "rgba(130,175,255,0.18)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Crisp 4-point star flare
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(half, 6);
  ctx.lineTo(half, size - 6);
  ctx.moveTo(6, half);
  ctx.lineTo(size - 6, half);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface CardPlaneRecord {
  id: string;
  selector: string;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  hoverValue: number;
  isPortrait?: boolean;
}

interface StickerItem {
  sprite: THREE.Sprite;
  baseX: number;
  baseY: number;
  baseZ: number;
  curX: number;
  curY: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  depthFactor: number;
}

export function WebGLCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const {
    resolvedTheme,
    scrollVelRef,
    hoveredProjectId,
    hyperspaceProgress,
  } = useSite();

  const stateRef = useRef({
    pathname,
    resolvedTheme,
    hoveredProjectId,
    hyperspaceProgress,
    targetMouseX: 0,
    targetMouseY: 0,
    rawClientX: 0,
    rawClientY: 0,
  });

  useEffect(() => {
    stateRef.current.pathname = pathname;
    stateRef.current.resolvedTheme = resolvedTheme;
    stateRef.current.hoveredProjectId = hoveredProjectId;
    stateRef.current.hyperspaceProgress = hyperspaceProgress;
  }, [pathname, resolvedTheme, hoveredProjectId, hyperspaceProgress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Procedural Studio Environment for crisp glass tube reflections
    const envMap = createStudioEnvMap(renderer);
    const sparkleTex = createSparkleTexture();

    // =========================================================
    // SCENE 1: 3D Perspective (Glass Hello, 3D Cursor, Stickers, Warp, Footer)
    // =========================================================
    const scene3D = new THREE.Scene();
    scene3D.environment = envMap;

    const camera3D = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera3D.position.set(0, 0, 10);

    const ambientLight = new THREE.AmbientLight(0x5d7dff, 1.1);
    scene3D.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.0);
    keyLight.position.set(4, 7, 9);
    scene3D.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, 2.4);
    rimLight.position.set(-7, -3, 6);
    scene3D.add(rimLight);

    const cyanRim = new THREE.PointLight(0x7dd3fc, 4.0, 26);
    cyanRim.position.set(2.5, 3.2, 6.5);
    scene3D.add(cyanRim);

    // Bright Luminous Crystal Ice-White / Pearl-Cyan Glass Tube Material (pops off deep cobalt blue!)
    const glassTubeMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e8f8ff"),
      emissive: new THREE.Color("#38bdf8"),
      emissiveIntensity: 0.38,
      transmission: 0.72,
      opacity: 1,
      transparent: true,
      thickness: 1.15,
      ior: 1.52,
      attenuationColor: new THREE.Color("#bae6fd"),
      attenuationDistance: 2.4,
      roughness: 0.045,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      iridescence: 0.9,
      iridescenceIOR: 1.42,
      iridescenceThicknessRange: [180, 480],
      envMap,
      envMapIntensity: 3.4,
      side: THREE.FrontSide,
    });

    // Bright Fresnel inner-rim shader shell for glowing crystal glass tube highlights
    const fresnelRimMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        void main() {
          float ndotv = clamp(dot(normalize(vNormalW), normalize(vViewDir)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.0);
          vec3 rimCol = mix(vec3(0.55, 0.90, 1.0), vec3(1.0, 1.0, 1.0), fresnel);
          float glint = pow(max(0.0, sin(vNormalW.x * 5.0 + vNormalW.y * 4.0 + uTime * 1.4)), 12.0);
          vec3 finalCol = rimCol * fresnel * 0.85 + vec3(1.0, 1.0, 1.0) * glint * 0.38;
          gl_FragColor = vec4(finalCol, fresnel * 0.72 + glint * 0.28);
        }
      `,
    });

    // Bright Neon-Lime Crystal Glass Cursor Arrow (high contrast on deep cobalt!)
    const cursorMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#d4ff2e"),
      emissive: new THREE.Color("#5a8c00"),
      emissiveIntensity: 0.48,
      transmission: 0.45,
      thickness: 0.9,
      ior: 1.48,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMap,
      envMapIntensity: 2.5,
    });

    const heroGroup = new THREE.Group();
    const footerGroup = new THREE.Group();
    scene3D.add(heroGroup);
    scene3D.add(footerGroup);

    // Opaque volumetric cobalt-blue studio backdrop so Three.js transmission refracts it cleanly!
    const backdropShader = {
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uDarkMix;
        uniform vec3 uPageBg;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv - 0.5;
          float diag1 = exp(-pow((uv.x * 1.05 + uv.y * 0.85 - 0.1 * sin(uTime * 0.38)) * 3.0, 2.0));
          float diag2 = exp(-pow((uv.x * 0.85 - uv.y * 1.15 + 0.16) * 3.6, 2.0));
          vec3 deepNavy = vec3(0.015, 0.042, 0.195);
          vec3 cobaltBeam = vec3(0.075, 0.175, 0.56);
          vec3 studioCol = deepNavy + cobaltBeam * (diag1 * 0.6 + diag2 * 0.34);

          // Smooth vertical blend into page background (#0f1111 or #fbfaf4)
          float vFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
          vec3 finalCol = mix(uPageBg, studioCol, vFade * uDarkMix);
          gl_FragColor = vec4(finalCol, 1.0);
        }
      `,
    };

    const heroBackdropMat = new THREE.ShaderMaterial({
      vertexShader: backdropShader.vertexShader,
      fragmentShader: backdropShader.fragmentShader,
      transparent: false,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0 },
        uDarkMix: { value: 1.0 },
        uPageBg: { value: new THREE.Color("#0f1111") },
      },
    });
    const footerBackdropMat = heroBackdropMat.clone();

    const backdropGeo = new THREE.PlaneGeometry(30, 14);
    const heroBackdrop = new THREE.Mesh(backdropGeo, heroBackdropMat);
    heroBackdrop.position.set(0, 0, -4.2);
    heroGroup.add(heroBackdrop);

    const footerBackdrop = new THREE.Mesh(backdropGeo, footerBackdropMat);
    footerBackdrop.position.set(0, 0, -4.2);
    footerGroup.add(footerBackdrop);

    let helloModel: THREE.Object3D | null = null;
    let cntModel: THREE.Object3D | null = null;
    const sparkleSprites: { sprite: THREE.Sprite; phase: number; baseScale: number }[] = [];

    const gltfLoader = new GLTFLoader();
    const texLoader = new THREE.TextureLoader();

    const buildGlassModel = (
      root: THREE.Object3D,
      targetSize: number,
      mat: THREE.Material,
      addFresnelAndSparkles: boolean
    ) => {
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const scale = targetSize / maxDim;
      root.position.sub(center.multiplyScalar(scale));
      root.scale.setScalar(scale);

      const meshes: THREE.Mesh[] = [];
      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.material = mat;
          meshes.push(m);
        }
      });

      const pivot = new THREE.Group();
      pivot.add(root);

      if (addFresnelAndSparkles) {
        for (const m of meshes) {
          // Add subtle Fresnel hollow-glass rim shell
          const rimMesh = new THREE.Mesh(m.geometry, fresnelRimMaterial);
          rimMesh.position.copy(m.position);
          rimMesh.rotation.copy(m.rotation);
          rimMesh.scale.copy(m.scale).multiplyScalar(1.004);
          m.parent?.add(rimMesh);

          // Sample a handful of crisp specular star-glints onto the glass surface
          const posAttr = m.geometry.getAttribute("position");
          if (posAttr && posAttr.count > 20) {
            const count = Math.min(18, Math.floor(posAttr.count / 120) + 6);
            for (let i = 0; i < count; i++) {
              const vIdx = Math.floor(((i + 0.5) / count) * posAttr.count);
              const vx = posAttr.getX(vIdx);
              const vy = posAttr.getY(vIdx);
              const vz = posAttr.getZ(vIdx);
              const spMat = new THREE.SpriteMaterial({
                map: sparkleTex,
                transparent: true,
                opacity: 0.75,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              });
              const sp = new THREE.Sprite(spMat);
              sp.position.set(vx, vy, vz);
              const baseScale = (0.24 + (i % 4) * 0.09) / scale;
              sp.scale.setScalar(baseScale);
              m.add(sp);
              sparkleSprites.push({
                sprite: sp,
                phase: i * 1.73,
                baseScale,
              });
            }
          }
        }
      }

      return pivot;
    };

    gltfLoader.load(
      "/model/hello.gltf",
      (gltf) => {
        helloModel = buildGlassModel(gltf.scene, 5.2, glassTubeMaterial, true);
        helloModel.position.set(-0.2, -0.05, 0);
        heroGroup.add(helloModel);
      },
      undefined,
      () => {}
    );

    // Procedural 3D Blown Glass Tube "CONTACT" lettering for Footer (#contact)
    const buildContactGlassModel = () => {
      const group = new THREE.Group();
      const tubeRadius = 0.145;
      const capGeo = new THREE.SphereGeometry(tubeRadius, 16, 16);

      const addStroke = (
        pts: [number, number, number][],
        offsetX: number,
        closed = false
      ) => {
        const vectors = pts.map(
          ([x, y, z]) => new THREE.Vector3(x + offsetX, y, z)
        );
        const curve = new THREE.CatmullRomCurve3(vectors, closed, "catmullrom", 0.35);
        const geo = new THREE.TubeGeometry(curve, closed ? 48 : 32, tubeRadius, 20, closed);
        const mesh = new THREE.Mesh(geo, glassTubeMaterial);
        group.add(mesh);

        const rim = new THREE.Mesh(geo, fresnelRimMaterial);
        rim.scale.setScalar(1.005);
        group.add(rim);

        if (!closed) {
          const capStart = new THREE.Mesh(capGeo, glassTubeMaterial);
          capStart.position.copy(vectors[0]);
          group.add(capStart);

          const capEnd = new THREE.Mesh(capGeo, glassTubeMaterial);
          capEnd.position.copy(vectors[vectors.length - 1]);
          group.add(capEnd);
        }
      };

      const addC = (ox: number) => {
        addStroke(
          [
            [0.36, 0.4, 0.04],
            [0.08, 0.64, 0.06],
            [-0.28, 0.46, 0.02],
            [-0.42, 0.0, 0.0],
            [-0.28, -0.46, 0.02],
            [0.08, -0.64, 0.06],
            [0.36, -0.4, 0.04],
          ],
          ox
        );
      };

      const addO = (ox: number) => {
        const pts: [number, number, number][] = [];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          pts.push([Math.cos(a) * 0.4, Math.sin(a) * 0.62, Math.sin(a * 2) * 0.04]);
        }
        addStroke(pts, ox, true);
      };

      const addN = (ox: number) => {
        addStroke(
          [
            [-0.36, -0.62, 0.0],
            [-0.36, 0.0, 0.02],
            [-0.36, 0.62, 0.04],
          ],
          ox
        );
        addStroke(
          [
            [-0.34, 0.58, 0.08],
            [0.0, 0.0, 0.04],
            [0.34, -0.58, 0.08],
          ],
          ox
        );
        addStroke(
          [
            [0.36, -0.62, 0.0],
            [0.36, 0.0, 0.02],
            [0.36, 0.62, 0.04],
          ],
          ox
        );
      };

      const addT = (ox: number) => {
        addStroke(
          [
            [-0.42, 0.6, 0.04],
            [0.0, 0.62, 0.06],
            [0.42, 0.6, 0.04],
          ],
          ox
        );
        addStroke(
          [
            [0.0, 0.58, 0.0],
            [0.0, 0.0, 0.02],
            [0.0, -0.62, 0.0],
          ],
          ox
        );
      };

      const addA = (ox: number) => {
        addStroke(
          [
            [-0.4, -0.62, 0.0],
            [-0.2, 0.0, 0.03],
            [0.0, 0.62, 0.06],
          ],
          ox
        );
        addStroke(
          [
            [0.0, 0.62, 0.06],
            [0.2, 0.0, 0.03],
            [0.4, -0.62, 0.0],
          ],
          ox
        );
        addStroke(
          [
            [-0.22, -0.14, 0.08],
            [0.0, -0.14, 0.1],
            [0.22, -0.14, 0.08],
          ],
          ox
        );
      };

      const spacing = 1.18;
      const startX = -3 * spacing;
      addC(startX + 0 * spacing);
      addO(startX + 1 * spacing);
      addN(startX + 2 * spacing);
      addT(startX + 3 * spacing);
      addA(startX + 4 * spacing);
      addC(startX + 5 * spacing);
      addT(startX + 6 * spacing);

      group.scale.setScalar(0.68);
      group.position.set(0, 0.58, 0);
      return group;
    };

    cntModel = buildContactGlassModel();
    footerGroup.add(cntModel);

    // Floating stickers removed for a cleaner minimal visual aesthetic
    const heroStickers: StickerItem[] = [];
    const footerStickers: StickerItem[] = [];

    // Hyperspace Warp Starfield
    const warpGroup = new THREE.Group();
    scene3D.add(warpGroup);
    const streakCount = 380;
    const streakPositions = new Float32Array(streakCount * 6);
    const streakColors = new Float32Array(streakCount * 6);
    const streakSeeds: {
      angle: number;
      radius: number;
      z: number;
      speed: number;
      len: number;
    }[] = [];

    const palette = [
      new THREE.Color("#00f5ff"),
      new THREE.Color("#29ffc6"),
      new THREE.Color("#3b82f6"),
      new THREE.Color("#c084fc"),
      new THREE.Color("#f43f5e"),
    ];

    for (let i = 0; i < streakCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.28 + Math.random() * 4.8;
      const z = -22 + Math.random() * 28;
      const speed = 10 + Math.random() * 18;
      const len = 1.6 + Math.random() * 3.8;
      streakSeeds.push({ angle, radius, z, speed, len });

      const col = palette[i % palette.length];
      const idx = i * 6;
      streakColors[idx] = col.r;
      streakColors[idx + 1] = col.g;
      streakColors[idx + 2] = col.b;
      streakColors[idx + 3] = col.r;
      streakColors[idx + 4] = col.g;
      streakColors[idx + 5] = col.b;
    }

    const warpGeo = new THREE.BufferGeometry();
    warpGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(streakPositions, 3)
    );
    warpGeo.setAttribute("color", new THREE.BufferAttribute(streakColors, 3));
    const warpMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const warpLines = new THREE.LineSegments(warpGeo, warpMat);
    warpGroup.add(warpLines);

    // =========================================================
    // SCENE 2: 3D Perspective Camera calibrated 1:1 to screen pixels at z=0
    // Enables true 3D curved-screen cylindrical warp on scroll!
    // =========================================================
    const sceneCards = new THREE.Scene();
    const cardsFov = 45;
    const calcCardsCameraZ = (h: number) =>
      h / (2 * Math.tan(THREE.MathUtils.degToRad(cardsFov * 0.5)));

    const cameraCards = new THREE.PerspectiveCamera(
      cardsFov,
      width / height,
      10,
      5000
    );
    cameraCards.position.z = calcCardsCameraZ(height);

    const sharedPlaneGeo = new THREE.PlaneGeometry(1, 1, 32, 32);
    const cardPlanes: CardPlaneRecord[] = [];

    const createCardPlane = (
      id: string,
      selector: string,
      url1: string,
      url2: string,
      isPortrait = false
    ) => {
      const t1 = texLoader.load(url1);
      t1.colorSpace = THREE.SRGBColorSpace;
      t1.minFilter = THREE.LinearFilter;

      const t2 = url2 === url1 ? t1 : texLoader.load(url2);
      t2.colorSpace = THREE.SRGBColorSpace;
      t2.minFilter = THREE.LinearFilter;

      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        transparent: true,
        uniforms: {
          uTex1: { value: t1 },
          uTex2: { value: t2 },
          uHover: { value: 0 },
          uVelocity: { value: 0 },
          uViewport: { value: new THREE.Vector2(width, height) },
          uMouseNdc: { value: new THREE.Vector2(0, 0) },
          uMouseUv: { value: new THREE.Vector2(0.5, 0.5) },
        },
      });

      const mesh = new THREE.Mesh(sharedPlaneGeo, mat);
      mesh.visible = false;
      sceneCards.add(mesh);
      cardPlanes.push({ id, selector, mesh, hoverValue: 0, isPortrait });
    };

    createCardPlane(
      "portrait",
      '[data-webgl-plane="portrait"]',
      "/img/portrait.jpg",
      "/img/portrait.jpg",
      true
    );

    // =========================================================
    // POST-PROCESSING FLUID WAKE FBO (Hero & Footer liquid-smudge mouse wake)
    // =========================================================
    const dpr = Math.min(window.devicePixelRatio, 2);
    const sceneRT = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(width * dpr)),
      Math.max(1, Math.floor(height * dpr)),
      { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }
    );
    let wakeRead = new THREE.WebGLRenderTarget(256, 256, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    let wakeWrite = new THREE.WebGLRenderTarget(256, 256, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });

    // Clear wake buffers to neutral velocity (0.5, 0.5, 0.0)
    const neutralColor = new THREE.Color(0.5, 0.5, 0.0);
    renderer.setRenderTarget(wakeRead);
    renderer.setClearColor(neutralColor, 1);
    renderer.clear();
    renderer.setRenderTarget(wakeWrite);
    renderer.setClearColor(neutralColor, 1);
    renderer.clear();
    renderer.setRenderTarget(null);
    renderer.setClearColor(0x000000, 0);

    const fsQuadGeo = new THREE.PlaneGeometry(2, 2);
    const fsCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const wakeScene = new THREE.Scene();
    const wakeMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: WAKE_UPDATE_FRAG,
      uniforms: {
        uPrev: { value: wakeRead.texture },
        uMouseUv: { value: new THREE.Vector2(0.5, 0.5) },
        uMouseDelta: { value: new THREE.Vector2(0, 0) },
        uAspect: { value: width / Math.max(1, height) },
        uActive: { value: 0 },
      },
    });
    wakeScene.add(new THREE.Mesh(fsQuadGeo, wakeMat));

    const compositeScene = new THREE.Scene();
    const compositeMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: FLUID_COMPOSITE_FRAG,
      transparent: true,
      uniforms: {
        uScene: { value: sceneRT.texture },
        uWake: { value: wakeRead.texture },
      },
    });
    compositeScene.add(new THREE.Mesh(fsQuadGeo, compositeMat));

    // =========================================================
    // BELOW-THE-FOLD PIXELATED #c0fe04 SQUARE TRAIL POOL (About & Selected Work)
    // =========================================================
    interface TrailSquare {
      mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
      age: number;
      maxAge: number;
      active: boolean;
    }
    const trailSquareGeo = new THREE.PlaneGeometry(13, 13);
    const trailPool: TrailSquare[] = [];
    const limeFresh = new THREE.Color("#c0fe04");
    const limeOlive = new THREE.Color("#567007");
    for (let i = 0; i < 48; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: limeFresh.clone(),
        transparent: true,
        opacity: 0,
        depthTest: false,
      });
      const mesh = new THREE.Mesh(trailSquareGeo, mat);
      mesh.visible = false;
      mesh.position.z = 4;
      sceneCards.add(mesh);
      trailPool.push({ mesh, age: 0, maxAge: 0.72, active: false });
    }
    let trailCursor = 0;
    let lastTrailClientX = -999;
    let lastTrailClientY = -999;
    let prevWakeMouseUvX = 0.5;
    let prevWakeMouseUvY = 0.5;
    let wakeMouseMoved = false;

    const onMouseMove = (e: MouseEvent) => {
      stateRef.current.rawClientX = e.clientX;
      stateRef.current.rawClientY = e.clientY;
      stateRef.current.targetMouseX = (e.clientX / Math.max(1, width)) * 2 - 1;
      stateRef.current.targetMouseY = -(
        (e.clientY / Math.max(1, height)) * 2 -
        1
      );
      wakeMouseMoved = true;

      // Spawn discrete ~13px #c0fe04 pixel squares along cursor path when below the hero
      const dist = Math.hypot(
        e.clientX - lastTrailClientX,
        e.clientY - lastTrailClientY
      );
      const inHeroOrFooter = heroGroup.visible || footerGroup.visible;
      if (dist >= 22 && !inHeroOrFooter && stateRef.current.pathname === "/") {
        lastTrailClientX = e.clientX;
        lastTrailClientY = e.clientY;

        const sq = trailPool[trailCursor];
        trailCursor = (trailCursor + 1) % trailPool.length;
        // Snap lightly to 14px pixel grid + small organic scatter matching haoqi.design
        const jitterX = (Math.random() - 0.5) * 26;
        const jitterY = (Math.random() - 0.5) * 26;
        const px = Math.round((e.clientX + jitterX) / 14) * 14;
        const py = Math.round((e.clientY + jitterY) / 14) * 14;

        sq.mesh.position.set(px - width * 0.5, -(py - height * 0.5), 4);
        sq.mesh.material.color.copy(limeFresh);
        sq.mesh.material.opacity = 1;
        sq.mesh.visible = true;
        sq.age = 0;
        sq.maxAge = 0.55 + Math.random() * 0.35;
        sq.active = true;
      }
    };

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const curDpr = Math.min(window.devicePixelRatio, 2);
      renderer.setSize(width, height);
      sceneRT.setSize(
        Math.max(1, Math.floor(width * curDpr)),
        Math.max(1, Math.floor(height * curDpr))
      );
      camera3D.aspect = width / height;
      camera3D.updateProjectionMatrix();

      cameraCards.aspect = width / height;
      cameraCards.position.z = calcCardsCameraZ(height);
      cameraCards.updateProjectionMatrix();
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    // Spring state for smooth mouse & scroll physics
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let mouseVx = 0;
    let mouseVy = 0;
    let cursor3DX = 3.55;
    let cursor3DY = -1.85;
    let smoothedScrollVel = 0;
    let warpOpacity = 0;

    const updateStickersWithMouse = (
      list: StickerItem[],
      elapsed: number,
      mouseWorldX: number,
      mouseWorldY: number,
      xSpreadScale: number
    ) => {
      for (const item of list) {
        const floatY = Math.sin(elapsed * item.speed + item.phase) * 0.14;
        const floatX = Math.cos(elapsed * item.speed * 0.7 + item.phase) * 0.08;
        const targetX =
          item.baseX * xSpreadScale + floatX + smoothMouseX * item.depthFactor;
        const targetY = item.baseY + floatY + smoothMouseY * item.depthFactor;

        // Magnetic repulsion when mouse sweeps near a sticker
        const dx = item.curX - mouseWorldX;
        const dy = item.curY - mouseWorldY;
        const dist = Math.hypot(dx, dy);
        if (dist < 1.85 && dist > 0.001) {
          const push = (1.85 - dist) * 0.095;
          item.vx += (dx / dist) * push;
          item.vy += (dy / dist) * push;
        }

        // Soft pairwise separation so stickers never clump or overlap
        for (const other of list) {
          if (other === item) continue;
          const sx = item.curX - other.curX;
          const sy = item.curY - other.curY;
          const sDist = Math.hypot(sx, sy);
          const minGap = 1.25;
          if (sDist < minGap && sDist > 0.001) {
            const sep = (minGap - sDist) * 0.05;
            item.vx += (sx / sDist) * sep;
            item.vy += (sy / sDist) * sep;
          }
        }

        // Elastic spring back to target orbit
        item.vx = (item.vx + (targetX - item.curX) * 0.09) * 0.82;
        item.vy = (item.vy + (targetY - item.curY) * 0.09) * 0.82;
        item.curX += item.vx;
        item.curY += item.vy;

        item.sprite.position.set(item.curX, item.curY, item.baseZ);
        item.sprite.material.rotation =
          Math.sin(elapsed * 0.8 + item.phase) * 0.08 - item.vx * 0.45;
      }
    };

    const render = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      // Spring-damped mouse tracking
      const nextMx = st.targetMouseX;
      const nextMy = st.targetMouseY;
      mouseVx = (mouseVx + (nextMx - smoothMouseX) * 0.14) * 0.78;
      mouseVy = (mouseVy + (nextMy - smoothMouseY) * 0.14) * 0.78;
      smoothMouseX += mouseVx;
      smoothMouseY += mouseVy;

      // Convert NDC mouse to world plane at z=0 for Hero/Footer
      const halfH = Math.tan(THREE.MathUtils.degToRad(38 * 0.5)) * 10;
      const halfW = halfH * (width / Math.max(1, height));
      const mouseWorldX = smoothMouseX * halfW;
      const mouseWorldY = smoothMouseY * halfH;

      const isHome = st.pathname === "/";
      const isDark = st.resolvedTheme === "dark";
      const pageBgColor = isDark ? 0x0f1111 : 0xfbfaf4;

      fresnelRimMaterial.uniforms.uTime.value = elapsed;
      heroBackdropMat.uniforms.uTime.value = elapsed;
      heroBackdropMat.uniforms.uDarkMix.value = isDark ? 1.0 : 0.0;
      heroBackdropMat.uniforms.uPageBg.value.setHex(pageBgColor);

      footerBackdropMat.uniforms.uTime.value = elapsed;
      footerBackdropMat.uniforms.uDarkMix.value = isDark ? 1.0 : 0.0;
      footerBackdropMat.uniforms.uPageBg.value.setHex(pageBgColor);

      // Instantaneous 60fps Lenis scroll velocity with smooth spring envelope
      const rawScrollVel = scrollVelRef.current;
      smoothedScrollVel += (rawScrollVel - smoothedScrollVel) * 0.16;

      // Animate glass sparkle glints
      for (const s of sparkleSprites) {
        const twinkle =
          0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 2.6 + s.phase), 3);
        s.sprite.scale.setScalar(s.baseScale * twinkle);
        s.sprite.material.opacity = 0.25 + twinkle * 0.75;
      }

      // Responsive scale factor so 3D models fit boldly and cleanly from 375px mobile to desktop
      const aspect = width / Math.max(1, height);
      const isMobile = width < 768;
      const helloScale = isMobile
        ? THREE.MathUtils.clamp(aspect / 0.82, 0.56, 0.85)
        : THREE.MathUtils.clamp(aspect / 1.32, 0.68, 1.0);

      // Sync Hero & Footer DOM positions
      const heroEl = isHome
        ? (document.querySelector("[data-hero-section]") as HTMLElement | null)
        : null;
      const footerEl = isHome
        ? (document.querySelector("#contact") as HTMLElement | null)
        : null;

      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        const visible = rect.bottom > -120 && rect.top < height + 120;
        heroGroup.visible = visible;
        if (visible) {
          const offsetRatio =
            (rect.top + rect.height * 0.5 - height * 0.5) / height;
          heroGroup.position.y = -offsetRatio * 7.2;

          if (helloModel) {
            helloModel.scale.setScalar(helloScale);
            helloModel.rotation.y =
              Math.sin(elapsed * 0.5) * 0.11 +
              smoothMouseX * 0.28 +
              mouseVx * 0.65;
            helloModel.rotation.x =
              Math.cos(elapsed * 0.42) * 0.055 -
              smoothMouseY * 0.2 -
              mouseVy * 0.45;
            helloModel.rotation.z = -mouseVx * 0.25;
            helloModel.position.x =
              (isMobile ? 0 : -0.15) + smoothMouseX * 0.32 * helloScale;
            helloModel.position.y =
              (isMobile ? 0.05 : -0.05) + smoothMouseY * 0.2 * helloScale;
          }
        }
      } else {
        heroGroup.visible = false;
      }

      if (footerEl) {
        const rect = footerEl.getBoundingClientRect();
        const visible = rect.bottom > -120 && rect.top < height + 120;
        footerGroup.visible = visible;
        if (visible) {
          const offsetRatio =
            (rect.top + rect.height * 0.5 - height * 0.5) / height;
          footerGroup.position.y = -offsetRatio * 7.2;

          if (cntModel) {
            const contactScale = isMobile
              ? THREE.MathUtils.clamp(aspect / 1.28, 0.34, 0.52)
              : THREE.MathUtils.clamp(aspect / 1.35, 0.48, 0.68);
            cntModel.scale.setScalar(contactScale);
            cntModel.rotation.y =
              Math.sin(elapsed * 0.45) * 0.08 +
              smoothMouseX * 0.22 +
              mouseVx * 0.45;
            cntModel.rotation.x = -smoothMouseY * 0.16 - mouseVy * 0.35;
            cntModel.position.x = smoothMouseX * 0.22 * helloScale;
            // Tight balanced gap right above GET IN TOUCH on both mobile and desktop
            cntModel.position.y =
              (isMobile ? 0.92 : 0.52) + smoothMouseY * 0.1 * helloScale;
          }
        }
      } else {
        footerGroup.visible = false;
      }

      // Hyperspace warp streaks
      const targetWarp = isHome && st.hyperspaceProgress > 0 ? 1 : 0;
      warpOpacity += (targetWarp - warpOpacity) * 0.1;
      warpMat.opacity = warpOpacity;
      warpGroup.visible = warpOpacity > 0.01;

      if (warpGroup.visible) {
        const posAttr = warpGeo.getAttribute(
          "position"
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const boost = 1 + Math.abs(smoothedScrollVel) * 0.22;

        for (let i = 0; i < streakCount; i++) {
          const s = streakSeeds[i];
          s.z += s.speed * boost * dt;
          if (s.z > 8) s.z = -24;

          const x = Math.cos(s.angle) * s.radius;
          const y = Math.sin(s.angle) * s.radius;
          const idx = i * 6;
          arr[idx] = x;
          arr[idx + 1] = y;
          arr[idx + 2] = s.z;
          arr[idx + 3] = x * 1.06;
          arr[idx + 4] = y * 1.06;
          arr[idx + 5] = s.z - s.len * boost;
        }
        posAttr.needsUpdate = true;
      }

      // Update Portrait & Selected Work DOM-synced 3D curved-screen planes
      for (const rec of cardPlanes) {
        if (!isHome) {
          rec.mesh.visible = false;
          continue;
        }
        const domEl = document.querySelector(rec.selector) as HTMLElement | null;
        if (!domEl) {
          rec.mesh.visible = false;
          continue;
        }
        const rect = domEl.getBoundingClientRect();
        if (
          rect.width < 2 ||
          rect.height < 2 ||
          rect.bottom < -180 ||
          rect.top > height + 180
        ) {
          rec.mesh.visible = false;
          continue;
        }
        rec.mesh.visible = true;
        const cx = rect.left + rect.width * 0.5 - width * 0.5;
        const cy = -(rect.top + rect.height * 0.5 - height * 0.5);
        rec.mesh.position.set(cx, cy, 0);
        rec.mesh.scale.set(rect.width, rect.height, 1);

        const isHovered = !rec.isPortrait && st.hoveredProjectId === rec.id;
        const targetHover = isHovered ? 1 : 0;
        rec.hoverValue += (targetHover - rec.hoverValue) * 0.13;

        const uniforms = rec.mesh.material.uniforms;
        uniforms.uHover.value = rec.hoverValue;
        uniforms.uVelocity.value = smoothedScrollVel;
        uniforms.uViewport.value.set(width, height);
        uniforms.uMouseNdc.value.set(smoothMouseX, smoothMouseY);

        if (isHovered) {
          const u = THREE.MathUtils.clamp(
            (st.rawClientX - rect.left) / Math.max(1, rect.width),
            0,
            1
          );
          const v = THREE.MathUtils.clamp(
            1 - (st.rawClientY - rect.top) / Math.max(1, rect.height),
            0,
            1
          );
          uniforms.uMouseUv.value.set(u, v);
        }
      }

      // Decay below-the-fold #c0fe04 pixel trail squares (#c0fe04 -> olive -> transparent)
      for (const sq of trailPool) {
        if (!sq.active) continue;
        sq.age += dt;
        const t = sq.age / sq.maxAge;
        if (t >= 1) {
          sq.active = false;
          sq.mesh.visible = false;
        } else {
          sq.mesh.material.color.lerpColors(limeFresh, limeOlive, Math.min(1, t * 1.2));
          sq.mesh.material.opacity = Math.pow(1 - t, 1.35);
        }
      }

      // Update Ping-Pong Fluid Wake FBO for Hero & Footer mouse drag smudge
      const curWakeUvX = st.rawClientX / Math.max(1, width);
      const curWakeUvY = 1 - st.rawClientY / Math.max(1, height);
      const deltaWakeX = wakeMouseMoved ? curWakeUvX - prevWakeMouseUvX : 0;
      const deltaWakeY = wakeMouseMoved ? curWakeUvY - prevWakeMouseUvY : 0;
      prevWakeMouseUvX = curWakeUvX;
      prevWakeMouseUvY = curWakeUvY;
      wakeMouseMoved = false;

      const fluidActive = (heroGroup.visible || footerGroup.visible) && isHome;
      wakeMat.uniforms.uPrev.value = wakeRead.texture;
      wakeMat.uniforms.uMouseUv.value.set(curWakeUvX, curWakeUvY);
      wakeMat.uniforms.uMouseDelta.value.set(deltaWakeX, deltaWakeY);
      wakeMat.uniforms.uAspect.value = width / Math.max(1, height);
      wakeMat.uniforms.uActive.value = fluidActive ? 1.0 : 0.0;

      renderer.autoClear = true;
      renderer.setRenderTarget(wakeWrite);
      renderer.render(wakeScene, fsCamera);

      // Swap ping-pong FBOs
      const tmp = wakeRead;
      wakeRead = wakeWrite;
      wakeWrite = tmp;

      // Render 3D Hero/Footer/Warp scene into offscreen RT, then composite with fluid wake
      renderer.setRenderTarget(sceneRT);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(scene3D, camera3D);

      renderer.setRenderTarget(null);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      compositeMat.uniforms.uScene.value = sceneRT.texture;
      compositeMat.uniforms.uWake.value = wakeRead.texture;
      renderer.render(compositeScene, fsCamera);

      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(sceneCards, cameraCards);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      sharedPlaneGeo.dispose();
      backdropGeo.dispose();
      fsQuadGeo.dispose();
      trailSquareGeo.dispose();
      for (const sq of trailPool) sq.mesh.material.dispose();
      sceneRT.dispose();
      wakeRead.dispose();
      wakeWrite.dispose();
      wakeMat.dispose();
      compositeMat.dispose();
      warpGeo.dispose();
      warpMat.dispose();
      glassTubeMaterial.dispose();
      fresnelRimMaterial.dispose();
      cursorMaterial.dispose();
      envMap.dispose();
      sparkleTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollVelRef]);

  return (
    <div className="top-0 left-0 z-0 fixed w-full h-dvh lg:h-screen pointer-events-none">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 22% 44%, rgba(192,254,4,0.22) 1px, transparent 1.2px), radial-gradient(circle at 76% 68%, rgba(192,254,4,0.18) 1px, transparent 1.2px)",
          backgroundSize: "14px 14px",
        }}
      />
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
}
