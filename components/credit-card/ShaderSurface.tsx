"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { CardSheenHandle, PointerNorm } from "@/lib/card-sheen";

type ShaderSurfaceProps = {
  className?: string;
  pointer: PointerNorm;
  tilt: PointerNorm;
  active?: boolean;
};

const FALLBACK_STYLE: CSSProperties = {
  backgroundImage: `
    radial-gradient(120% 80% at 20% 15%, rgba(180, 190, 210, 0.18), transparent 55%),
    radial-gradient(90% 70% at 85% 80%, rgba(140, 150, 170, 0.12), transparent 50%),
    linear-gradient(135deg, #1a1c20 0%, #0c0d10 42%, #15171c 72%, #090a0c 100%)
  `,
};

export function ShaderSurface({
  className,
  pointer,
  tilt,
  active = true,
}: ShaderSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<CardSheenHandle | null>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;

    let cancelled = false;
    let handle: CardSheenHandle | null = null;

    void import("@/lib/card-sheen").then(({ startCardSheen }) => {
      if (cancelled) return;
      handle = startCardSheen(canvas);
      handleRef.current = handle;
      void handle.ready.catch((error: unknown) => {
        if (cancelled) return;
        console.warn("WebGPU card sheen unavailable; using CSS fallback.", error);
        setUseFallback(true);
        handle?.dispose();
        handleRef.current = null;
      });
    });

    return () => {
      cancelled = true;
      handle?.dispose();
      handleRef.current = null;
    };
  }, [active]);

  useEffect(() => {
    handleRef.current?.setPointer(pointer);
  }, [pointer]);

  useEffect(() => {
    handleRef.current?.setTilt(tilt);
  }, [tilt]);

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)} aria-hidden>
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 h-full w-full",
          useFallback || !active ? "opacity-0" : "opacity-100",
        )}
      />
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-500",
          useFallback || !active ? "opacity-100" : "opacity-0",
        )}
        style={FALLBACK_STYLE}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),transparent_35%,rgba(0,0,0,0.25))]" />
    </div>
  );
}
