"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789[]/\\<>+*?#";

interface ScrambleTextProps {
  text: string;
  className?: string;
  triggerOnHover?: boolean;
  triggerOnMount?: boolean;
  duration?: number;
  highlightColor?: string;
}

interface CharState {
  char: string;
  scrambled: boolean;
}

export function ScrambleText({
  text,
  className = "",
  triggerOnHover = true,
  triggerOnMount = false,
  duration = 380,
  highlightColor = "#dfff81",
}: ScrambleTextProps) {
  const [chars, setChars] = useState<CharState[]>(() =>
    text.split("").map((c) => ({ char: c, scrambled: false }))
  );
  const rafRef = useRef<number | null>(null);
  const prevTextRef = useRef(text);

  const runScramble = useCallback(
    (target: string) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const start = performance.now();
      const len = target.length;

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const revealCount = Math.floor(t * len);

        const next: CharState[] = target.split("").map((orig, idx) => {
          if (orig === " " || orig === "\n") {
            return { char: orig, scrambled: false };
          }
          if (idx < revealCount || t >= 1) {
            return { char: orig, scrambled: false };
          }
          if (idx <= revealCount + 3) {
            const rand =
              GLYPHS[Math.floor(Math.random() * GLYPHS.length)] || orig;
            return { char: rand, scrambled: true };
          }
          return { char: orig, scrambled: false };
        });

        setChars(next);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [duration]
  );

  useEffect(() => {
    if (prevTextRef.current !== text) {
      prevTextRef.current = text;
      runScramble(text);
    } else {
      setChars(text.split("").map((c) => ({ char: c, scrambled: false })));
    }
  }, [text, runScramble]);

  useEffect(() => {
    if (triggerOnMount) {
      runScramble(text);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span
      className={className}
      onMouseEnter={triggerOnHover ? () => runScramble(text) : undefined}
    >
      {chars.map((item, i) => (
        <span
          key={i}
          style={item.scrambled ? { color: highlightColor } : undefined}
        >
          {item.char}
        </span>
      ))}
    </span>
  );
}
