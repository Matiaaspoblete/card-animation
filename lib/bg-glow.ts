import {
  clock,
  effect,
  frameLoop,
  init,
  surface,
  type FrameLoopHandle,
  type Gpu,
} from "vgpu";
import bgGlowShader from "@/shaders/bg-glow.wgsl";
import { logRenderPath, probeWebGpu } from "@/lib/webgpu";

export type BgGlowHandle = {
  ready: Promise<void>;
  dispose: () => void;
};

function prefersReducedMotion() {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function startBgGlow(canvas: HTMLCanvasElement): BgGlowHandle {
  let disposed = false;
  let gpu: Gpu | undefined;
  let loop: FrameLoopHandle | undefined;
  let removeMotion = () => {};

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    removeMotion();
    loop?.stop();
    gpu?.dispose();
  };

  const ready = (async () => {
    const probe = await probeWebGpu();
    logRenderPath("background glow", probe);
    if (probe.path !== "webgpu") {
      throw new Error(`WebGPU unavailable: ${probe.reason}`);
    }

    const context = await init();
    if (disposed) {
      context.dispose();
      return;
    }
    gpu = context;

    const canvasSurface = surface(context, canvas, { dpr: [1, 1.5] });
    const glow = effect(context, bgGlowShader, {
      label: "bg-glow",
      set: {
        params: {
          time: 0,
          reduced_motion: prefersReducedMotion() ? 1 : 0,
        },
      },
    });
    await glow.compile({ colors: [canvasSurface.format] });
    if (disposed) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      glow.set({ params: { reduced_motion: motionQuery.matches ? 1 : 0 } });
    };
    motionQuery.addEventListener("change", syncMotion);
    removeMotion = () => motionQuery.removeEventListener("change", syncMotion);

    const time = clock(context);
    loop = frameLoop(
      context,
      (frame) => {
        glow.set({ params: { time: time.time } });
        frame.pass(canvasSurface, glow);
      },
      { fps: motionQuery.matches ? 18 : 30 },
    );
  })().catch((error: unknown) => {
    if (disposed) return;
    dispose();
    throw error;
  });

  return { ready, dispose };
}
