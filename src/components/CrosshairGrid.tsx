"use client";

import React, { useEffect, useState } from "react";

export function CrosshairGrid() {
  const [size, setSize] = useState({ w: 1440, h: 900 });

  useEffect(() => {
    const update = () => {
      setSize({ w: window.innerWidth, h: window.innerHeight });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const { w, h } = size;
  const isDesktop = w >= 1024;
  const marginX = isDesktop ? 56.5 : 16.5;
  const xCols = isDesktop
    ? [
        marginX,
        Math.round(w * 0.3465) + 0.5,
        Math.round(w * 0.6535) + 0.5,
        w - marginX + 1,
      ]
    : [marginX, Math.round(w * 0.5) + 0.5, w - marginX + 1];

  const yRows = [Math.round(h / 3), Math.round((h * 2) / 3)];
  const gap = 12; // crosshair gap radius around intersection
  const arm = 6; // crosshair arm radius

  const vSegments: string[] = [];
  for (const x of xCols) {
    vSegments.push(`M${x} 0V${yRows[0] - gap}`);
    vSegments.push(`M${x} ${yRows[0] + gap}V${yRows[1] - gap}`);
    vSegments.push(`M${x} ${yRows[1] + gap}V${h}`);
  }

  const hSegments: string[] = [];
  for (const y of yRows) {
    let prevEnd = 0;
    for (const x of xCols) {
      hSegments.push(`M${prevEnd} ${y}H${x - gap}`);
      prevEnd = x + gap;
    }
    hSegments.push(`M${prevEnd} ${y}H${w}`);
  }

  const crosses: string[] = [];
  for (const x of xCols) {
    for (const y of yRows) {
      crosses.push(`M${x} ${y - arm}V${y + arm}`);
      crosses.push(`M${x - arm} ${y}H${x + arm}`);
    }
  }

  return (
    <div className="z-20 fixed inset-0 w-full h-full pointer-events-none mix-blend-difference">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-full block shape-rendering-crispEdges"
      >
        <path
          d={vSegments.join("")}
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth="1"
          fill="none"
        />
        <path
          d={hSegments.join("")}
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth="1"
          fill="none"
        />
        <path
          d={crosses.join("")}
          stroke="#FFFFFF"
          strokeWidth="1"
          fill="none"
          opacity="0.4"
        />
      </svg>
    </div>
  );
}
