"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type ThemeMode = "system" | "light" | "dark";

interface SiteContextValue {
  themeMode: ThemeMode;
  resolvedTheme: "light" | "dark";
  cycleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  soundPlaying: boolean;
  toggleSound: () => void;
  scrollProgress: number;
  setScrollProgress: (p: number) => void;
  scrollVelocity: number;
  setScrollVelocity: (v: number) => void;
  scrollVelRef: React.MutableRefObject<number>;
  inFooter: boolean;
  setInFooter: (v: boolean) => void;
  hyperspaceProgress: number;
  setHyperspaceProgress: (v: number) => void;
  hoveredProjectId: string | null;
  setHoveredProjectId: (id: string | null) => void;
  preloaderDone: boolean;
  setPreloaderDone: (done: boolean) => void;
  loadProgress: number;
  setLoadProgress: (p: number) => void;
  unlockedCompany: boolean;
  setUnlockedCompany: (u: boolean) => void;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  scrollToTarget: (selectorOrTop: string | number) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [inFooter, setInFooter] = useState(false);
  const [hyperspaceProgress, setHyperspaceProgress] = useState(0);
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [unlockedCompany, setUnlockedCompany] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollVelRef = useRef<number>(0);

  // Always lock site to Dark Mode
  useEffect(() => {
    setResolvedTheme("dark");
    const root = document.documentElement;
    root.classList.remove("light");
    root.classList.add("dark");
  }, []);

  const setThemeMode = useCallback((_mode: ThemeMode) => {
    setThemeModeState("dark");
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeModeState("dark");
  }, []);

  const toggleSound = useCallback(() => {
    setSoundPlaying(false);
  }, []);

  // Preloader smooth progress fallback
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1250;
    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setLoadProgress((prev) => Math.max(prev, pct));
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setPreloaderDone(true), 220);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const scrollToTarget = useCallback((selectorOrTop: string | number) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    if (typeof selectorOrTop === "number") {
      container.scrollTo({ top: selectorOrTop, behavior: "smooth" });
      return;
    }
    const el = container.querySelector(selectorOrTop) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <SiteContext.Provider
      value={{
        themeMode,
        resolvedTheme,
        cycleTheme,
        setThemeMode,
        soundPlaying,
        toggleSound,
        scrollProgress,
        setScrollProgress,
        scrollVelocity,
        setScrollVelocity,
        scrollVelRef,
        inFooter,
        setInFooter,
        hyperspaceProgress,
        setHyperspaceProgress,
        hoveredProjectId,
        setHoveredProjectId,
        preloaderDone,
        setPreloaderDone,
        loadProgress,
        setLoadProgress,
        unlockedCompany,
        setUnlockedCompany,
        scrollContainerRef,
        scrollToTarget,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}
