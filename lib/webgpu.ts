export type WebGpuPath = "webgpu" | "fallback";

export type WebGpuProbe = {
  path: WebGpuPath;
  reason: string;
  hasNavigatorGpu: boolean;
};

/** Probe WebGPU availability without creating a device. */
export async function probeWebGpu(): Promise<WebGpuProbe> {
  if (typeof navigator === "undefined") {
    return {
      path: "fallback",
      reason: "non-browser environment",
      hasNavigatorGpu: false,
    };
  }

  const gpu = navigator.gpu;
  if (!gpu) {
    return {
      path: "fallback",
      reason: "navigator.gpu is undefined",
      hasNavigatorGpu: false,
    };
  }

  try {
    const adapter = await gpu.requestAdapter();
    if (!adapter) {
      return {
        path: "fallback",
        reason: "requestAdapter() returned null",
        hasNavigatorGpu: true,
      };
    }
    return {
      path: "webgpu",
      reason: "adapter available",
      hasNavigatorGpu: true,
    };
  } catch (error) {
    return {
      path: "fallback",
      reason: error instanceof Error ? error.message : "requestAdapter() threw",
      hasNavigatorGpu: true,
    };
  }
}

export function logRenderPath(scope: string, probe: WebGpuProbe) {
  if (process.env.NODE_ENV === "production") return;
  const tag = probe.path === "webgpu" ? "WebGPU" : "CSS fallback";
  console.info(`[card] ${scope}: ${tag} (${probe.reason})`);
}
