"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type AmbientBackgroundProps = {
  reducedMotion?: boolean;
};

export function AmbientBackground({
  reducedMotion = false,
}: AmbientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let dispose = () => {};

    void import("@/lib/bg-glow").then(({ startBgGlow }) => {
      if (cancelled) return;
      const handle = startBgGlow(canvas);
      dispose = handle.dispose;
      void handle.ready
        .then(() => {
          if (cancelled) return;
          if (process.env.NODE_ENV !== "production") {
            console.info("[card] background glow: WebGPU path active");
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          console.warn(
            "[card] background glow: CSS fallback path active",
            error,
          );
          setUseFallback(true);
          handle.dispose();
        });
    });

    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 h-full w-full",
          useFallback ? "opacity-0" : "opacity-100",
        )}
      />
      <div
        className={cn(
          "ambient-glow-fallback absolute inset-0",
          useFallback ? "opacity-100" : "opacity-0",
          reducedMotion && "ambient-glow-fallback--calm",
        )}
      />
    </div>
  );
}
