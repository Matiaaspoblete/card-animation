"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

export type Vec2 = { x: number; y: number };

type MotionOptions = {
  reducedMotion: boolean;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

type DeviceOrientationPermission = {
  requestPermission?: () => Promise<"granted" | "denied" | "default">;
};

/**
 * Continuous card motion: idle float + pointer/touch tilt + optional gyro.
 * Reduced motion shrinks amplitudes but keeps a gentle breathe.
 */
export function useCardMotion({ reducedMotion }: MotionOptions) {
  const [tilt, setTilt] = useState<Vec2>({ x: 0, y: 0 });
  const [pointer, setPointer] = useState<Vec2>({ x: 0.18, y: -0.12 });
  const [gyroEnabled, setGyroEnabled] = useState(false);

  const interactingRef = useRef(false);
  const inputTiltRef = useRef<Vec2>({ x: 0, y: 0 });
  const inputPointerRef = useRef<Vec2>({ x: 0.18, y: -0.12 });
  const gyroTiltRef = useRef<Vec2>({ x: 0, y: 0 });
  const smoothTiltRef = useRef<Vec2>({ x: 0, y: 0 });
  const smoothPointerRef = useRef<Vec2>({ x: 0.18, y: -0.12 });
  const startRef = useRef(0);
  const gyroListeningRef = useRef(false);
  const gyroCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    startRef.current = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = (now - startRef.current) / 1000;
      const amp = reducedMotion ? 0.35 : 1;
      const speed = reducedMotion ? 0.45 : 1;

      const idleX = Math.sin(elapsed * 0.7 * speed) * 5.5 * amp;
      const idleY = Math.cos(elapsed * 0.55 * speed) * 7.5 * amp;
      const idlePointerX =
        Math.sin(elapsed * 0.35 * speed) * 0.55 * amp + 0.05;
      const idlePointerY =
        Math.cos(elapsed * 0.42 * speed) * 0.4 * amp - 0.08;

      let targetTilt = { x: idleX, y: idleY };
      let targetPointer = { x: idlePointerX, y: idlePointerY };

      if (interactingRef.current) {
        targetTilt = {
          x: inputTiltRef.current.x,
          y: inputTiltRef.current.y,
        };
        targetPointer = {
          x: inputPointerRef.current.x,
          y: inputPointerRef.current.y,
        };
      } else if (gyroListeningRef.current) {
        targetTilt = {
          x: idleX * 0.35 + gyroTiltRef.current.x,
          y: idleY * 0.35 + gyroTiltRef.current.y,
        };
        targetPointer = {
          x: clamp(gyroTiltRef.current.y / 14, -1, 1),
          y: clamp(-gyroTiltRef.current.x / 10, -1, 1),
        };
      }

      const blend = interactingRef.current ? 0.28 : 0.08;
      smoothTiltRef.current = {
        x: lerp(smoothTiltRef.current.x, targetTilt.x, blend),
        y: lerp(smoothTiltRef.current.y, targetTilt.y, blend),
      };
      smoothPointerRef.current = {
        x: lerp(smoothPointerRef.current.x, targetPointer.x, blend),
        y: lerp(smoothPointerRef.current.y, targetPointer.y, blend),
      };

      setTilt({ ...smoothTiltRef.current });
      setPointer({ ...smoothPointerRef.current });
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      gyroCleanupRef.current?.();
      gyroCleanupRef.current = null;
    };
  }, [reducedMotion]);

  const applyPointer = (clientX: number, clientY: number, rect: DOMRect) => {
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    const amp = reducedMotion ? 0.55 : 1;
    inputTiltRef.current = {
      x: clamp((0.5 - ny) * 16 * amp, -12, 12),
      y: clamp((nx - 0.5) * 20 * amp, -16, 16),
    };
    inputPointerRef.current = {
      x: clamp((nx - 0.5) * 2, -1, 1),
      y: clamp((ny - 0.5) * 2, -1, 1),
    };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (!event.isPrimary) return;
    interactingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    applyPointer(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect(),
    );
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!event.isPrimary) return;

    if (!interactingRef.current) {
      // Desktop hover tilt without requiring press.
      if (event.pointerType === "mouse") {
        interactingRef.current = true;
      } else {
        return;
      }
    }

    applyPointer(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect(),
    );
  };

  const endInteraction = () => {
    interactingRef.current = false;
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    if (!event.isPrimary) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (event.pointerType !== "mouse") endInteraction();
  };

  const onPointerLeave = () => {
    endInteraction();
  };

  const enableGyro = async () => {
    if (typeof window === "undefined" || gyroListeningRef.current) return;

    const Orientation = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & DeviceOrientationPermission)
      | undefined;

    if (!Orientation) return;

    try {
      if (typeof Orientation.requestPermission === "function") {
        const result = await Orientation.requestPermission();
        if (result !== "granted") {
          if (process.env.NODE_ENV !== "production") {
            console.info("[card] DeviceOrientation permission denied");
          }
          return;
        }
      }
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.info("[card] DeviceOrientation permission failed", error);
      }
      return;
    }

    const onOrient = (event: DeviceOrientationEvent) => {
      const beta = event.beta ?? 0;
      const gamma = event.gamma ?? 0;
      const amp = reducedMotion ? 0.4 : 1;
      gyroTiltRef.current = {
        x: clamp((-beta + 45) * 0.18 * amp, -10, 10),
        y: clamp(gamma * 0.28 * amp, -14, 14),
      };
    };

    window.addEventListener("deviceorientation", onOrient, true);
    gyroListeningRef.current = true;
    setGyroEnabled(true);
    if (process.env.NODE_ENV !== "production") {
      console.info("[card] DeviceOrientation (gyro) enabled");
    }

    const cleanup = () => {
      window.removeEventListener("deviceorientation", onOrient, true);
      gyroListeningRef.current = false;
      setGyroEnabled(false);
    };
    gyroCleanupRef.current = cleanup;
  };

  return {
    tilt,
    pointer,
    gyroEnabled,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onPointerLeave,
    },
    enableGyro,
  };
}
