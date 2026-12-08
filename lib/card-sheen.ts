import {
  clock,
  effect,
  frameLoop,
  init,
  surface,
  type FrameLoopHandle,
  type Gpu,
} from "vgpu";
import cardSheenShader from "@/shaders/card-sheen.wgsl";
import { logRenderPath, probeWebGpu } from "@/lib/webgpu";

export type PointerNorm = { x: number; y: number };
export type CardFace = "front" | "back";

export type CardSheenHandle = {
  ready: Promise<void>;
  setPointer: (pointer: PointerNorm) => void;
  setTilt: (tilt: PointerNorm) => void;
  dispose: () => void;
};

function prefersReducedMotion() {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Starts the card mesh+sheen loop on `canvas`. */
export function startCardSheen(
  canvas: HTMLCanvasElement,
  face: CardFace = "front",
): CardSheenHandle {
  let disposed = false;
  let gpu: Gpu | undefined;
  let loop: FrameLoopHandle | undefined;
  let pointer = { x: 0.15, y: -0.1 };
  let tilt = { x: 0, y: 0 };
  let unsubscribeResize = () => {};

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    unsubscribeResize();
    loop?.stop();
    gpu?.dispose();
  };

  const ready = (async () => {
    const probe = await probeWebGpu();
    logRenderPath(`card surface (${face})`, probe);
    if (probe.path !== "webgpu") {
      throw new Error(`WebGPU unavailable: ${probe.reason}`);
    }

    const context = await init();
    if (disposed) {
      context.dispose();
      return;
    }
    gpu = context;

    const canvasSurface = surface(context, canvas, { dpr: [1, 2] });
    const sheen = effect(context, cardSheenShader, {
      label: `card-surface-${face}`,
      set: {
        params: {
          time: 0,
          reduced_motion: prefersReducedMotion() ? 1 : 0,
          pointer: [pointer.x, pointer.y],
          tilt: [tilt.x, tilt.y],
          face: face === "back" ? 1 : 0,
        },
      },
    });

    await sheen.compile({ colors: [canvasSurface.format] });
    if (disposed) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      sheen.set({
        params: { reduced_motion: motionQuery.matches ? 1 : 0 },
      });
    };
    motionQuery.addEventListener("change", syncMotion);

    unsubscribeResize = () => {
      motionQuery.removeEventListener("change", syncMotion);
    };

    const time = clock(context);
    loop = frameLoop(
      context,
      (frame) => {
        sheen.set({
          params: {
            time: time.time,
            pointer: [pointer.x, pointer.y],
            tilt: [tilt.x, tilt.y],
            face: face === "back" ? 1 : 0,
          },
        });
        frame.pass(canvasSurface, sheen);
      },
      { fps: motionQuery.matches ? 24 : 60 },
    );
  })().catch((error: unknown) => {
    if (disposed) return;
    dispose();
    throw error;
  });

  return {
    ready,
    setPointer: (next) => {
      pointer = next;
    },
    setTilt: (next) => {
      tilt = next;
    },
    dispose,
  };
}
