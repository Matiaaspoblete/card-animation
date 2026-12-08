"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { CardSheenHandle, PointerNorm } from "@/lib/card-sheen";

type ShaderSurfaceProps = {
  className?: string;
  pointer: PointerNorm;
  tilt: PointerNorm;
  active?: boolean;
  reducedMotion?: boolean;
};

export function ShaderSurface({
  className,
  pointer,
  tilt,
  active = true,
  reducedMotion = false,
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
      void handle.ready
        .then(() => {
          if (cancelled) return;
          if (process.env.NODE_ENV !== "production") {
            console.info("[card] card sheen: WebGPU path active");
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          console.warn(
            "[card] card sheen: CSS fallback path active",
            error,
          );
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

  const sheenX = `${50 + pointer.x * 28}%`;
  const sheenY = `${45 + pointer.y * 22}%`;

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)} aria-hidden>
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 h-full w-full",
          useFallback || !active ? "opacity-0" : "opacity-100",
        )}
      />

      {/* Animated CSS fallback — always mounted so path switches are seamless */}
      <div
        className={cn(
          "card-sheen-fallback absolute inset-0",
          useFallback || !active ? "opacity-100" : "opacity-0",
          reducedMotion && "card-sheen-fallback--calm",
        )}
        style={
          {
            "--sheen-x": sheenX,
            "--sheen-y": sheenY,
          } as CSSProperties
        }
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),transparent_35%,rgba(0,0,0,0.28))]" />
    </div>
  );
}
