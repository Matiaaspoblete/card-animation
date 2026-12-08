"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { CardFace, CardSheenHandle, PointerNorm } from "@/lib/card-sheen";

type ShaderSurfaceProps = {
  className?: string;
  pointer: PointerNorm;
  tilt: PointerNorm;
  /** Only the visible face should be active to avoid dual GPU loops. */
  active?: boolean;
  reducedMotion?: boolean;
  face?: CardFace;
};

export function ShaderSurface({
  className,
  pointer,
  tilt,
  active = true,
  reducedMotion = false,
  face = "front",
}: ShaderSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<CardSheenHandle | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [gpuReady, setGpuReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) {
      handleRef.current?.dispose();
      handleRef.current = null;
      setGpuReady(false);
      return;
    }

    let cancelled = false;
    let handle: CardSheenHandle | null = null;
    setGpuReady(false);

    void import("@/lib/card-sheen").then(({ startCardSheen }) => {
      if (cancelled) return;
      handle = startCardSheen(canvas, face);
      handleRef.current = handle;
      void handle.ready
        .then(() => {
          if (cancelled) return;
          setUseFallback(false);
          setGpuReady(true);
          if (process.env.NODE_ENV !== "production") {
            console.info(`[card] ${face} surface: WebGPU path active`);
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          console.warn(`[card] ${face} surface: CSS fallback path active`, error);
          setUseFallback(true);
          setGpuReady(false);
          handle?.dispose();
          handleRef.current = null;
        });
    });

    return () => {
      cancelled = true;
      handle?.dispose();
      handleRef.current = null;
    };
  }, [active, face]);

  useEffect(() => {
    handleRef.current?.setPointer(pointer);
  }, [pointer]);

  useEffect(() => {
    handleRef.current?.setTilt(tilt);
  }, [tilt]);

  const sheenX = `${50 + pointer.x * 28}%`;
  const sheenY = `${45 + pointer.y * 22}%`;
  const showGpu = active && gpuReady && !useFallback;

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)} aria-hidden>
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 h-full w-full transition-opacity duration-300",
          showGpu ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        className={cn(
          "card-mesh-fallback absolute inset-0 transition-opacity duration-300",
          face === "back" && "card-mesh-fallback--back",
          showGpu ? "opacity-0" : "opacity-100",
          reducedMotion && "card-mesh-fallback--calm",
        )}
        style={
          {
            "--sheen-x": sheenX,
            "--sheen-y": sheenY,
          } as CSSProperties
        }
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_32%,rgba(0,0,0,0.3))]" />
    </div>
  );
}
