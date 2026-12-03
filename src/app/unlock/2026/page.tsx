"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSite } from "@/context/SiteContext";

function UnlockPasscodeInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get("return") || "/";
  const { setUnlockedCompany } = useSite();

  const [digits, setDigits] = useState<string[]>([]);
  const [errorShake, setErrorShake] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        router.push(returnUrl);
        return;
      }
      if (e.key === "Backspace") {
        setDigits((prev) => prev.slice(0, -1));
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        setDigits((prev) => {
          if (prev.length >= 4) return prev;
          const next = [...prev, e.key];
          if (next.length === 4) {
            const code = next.join("");
            if (code === "2026" || code === "1090") {
              setUnlockedCompany(true);
              setTimeout(() => router.push(returnUrl), 250);
            } else {
              setErrorShake(true);
              setTimeout(() => {
                setErrorShake(false);
                setDigits([]);
              }, 450);
            }
          }
          return next;
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [returnUrl, router, setUnlockedCompany]);

  return (
    <main className="w-full h-dvh lg:h-screen flex flex-col items-center justify-center bg-b1 text-l1">
      <div
        className={`relative transition-transform duration-150 ${
          errorShake ? "translate-x-2" : ""
        }`}
      >
        <span className="-top-10 left-1/2 absolute font-mono text-sm whitespace-nowrap -translate-x-1/2 select-none transition-colors text-l3">
          {errorShake ? "Invalid passcode" : "Please enter passcode"}
        </span>

        <div className="flex gap-3">
          {[0, 1, 2, 3].map((slotIdx) => {
            const filled = digits[slotIdx];
            const isActive = digits.length === slotIdx;
            return (
              <div
                key={slotIdx}
                className="flex justify-center items-center rounded-full w-12 h-12 font-mono tabular-nums text-l1 text-lg transition-shadow duration-300 ease-66"
                style={{
                  boxShadow:
                    isActive || filled
                      ? "inset 0 0 0 4px var(--label-1)"
                      : "inset 0 0 0 4px var(--label-3)",
                }}
              >
                {filled ? (
                  <span>•</span>
                ) : isActive ? (
                  <span
                    className="block bg-l1 w-px h-5 caret-blink"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default function UnlockPage() {
  return (
    <Suspense fallback={<main className="w-full h-screen bg-b1" />}>
      <UnlockPasscodeInner />
    </Suspense>
  );
}
