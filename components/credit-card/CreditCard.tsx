"use client";

import { useMemo } from "react";
import { ShaderSurface } from "./ShaderSurface";
import { useCardMotion } from "@/hooks/useCardMotion";

export type CardDetails = {
  cardNumber: string;
  cardHolder: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
};

type CreditCardProps = {
  details: CardDetails;
  flipped: boolean;
  reducedMotion: boolean;
};

export function CreditCard({ details, flipped, reducedMotion }: CreditCardProps) {
  const { tilt, pointer, gyroEnabled, handlers, enableGyro } = useCardMotion({
    reducedMotion,
  });

  const shaderTilt = useMemo(
    () => ({ x: tilt.y / 14, y: tilt.x / 10 }),
    [tilt.x, tilt.y],
  );

  const transform = useMemo(() => {
    const flip = flipped ? 180 : 0;
    const lift = reducedMotion ? 0 : Math.sin((tilt.x + tilt.y) * 0.08) * 6;
    return `perspective(1200px) translateY(${lift}px) rotateX(${tilt.x}deg) rotateY(${tilt.y + flip}deg)`;
  }, [flipped, reducedMotion, tilt.x, tilt.y]);

  // Soft contact shadow — readable on pure black via a faint grey lift.
  const shadow = useMemo(() => {
    const ox = tilt.y * 1.2;
    const oy = 26 + tilt.x * 0.9;
    const blur = 42 + Math.abs(tilt.x) + Math.abs(tilt.y);
    return `${ox}px ${oy}px ${blur}px 2px rgba(255,255,255,0.045), ${ox * 0.4}px ${oy + 8}px ${blur + 20}px 10px rgba(0,0,0,0.85)`;
  }, [tilt.x, tilt.y]);

  const displayNumber =
    details.cardNumber.trim().length > 0
      ? details.cardNumber
      : "•••• •••• •••• ••••";
  const displayName =
    details.cardHolder.trim().length > 0 ? details.cardHolder : "YOUR NAME";
  const displayExpiry = `${details.expiryMonth || "MM"}/${details.expiryYear || "YY"}`;

  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <div
        aria-hidden
        className="pointer-events-none absolute left-[10%] right-[10%] bottom-[-5%] h-[16%] rounded-[50%] bg-[#1a1a1a] blur-2xl"
        style={{
          transform: `translate3d(${tilt.y * 1.6}px, ${Math.max(0, -tilt.x) * 0.5}px, 0) scale(${1 + Math.abs(tilt.y) * 0.008})`,
          opacity: 0.7 + Math.abs(tilt.x) * 0.015,
        }}
      />

      <div
        className="relative [perspective:1200px]"
        style={{ touchAction: "none" }}
        {...handlers}
        onPointerDown={(event) => {
          handlers.onPointerDown(event);
          void enableGyro();
        }}
      >
        <div
          className="relative aspect-[1.586/1] w-full [transform-style:preserve-3d] will-change-transform"
          style={{
            transform,
            boxShadow: shadow,
            borderRadius: 18,
          }}
        >
          {/* Front */}
          <div className="absolute inset-0 overflow-hidden rounded-[18px] border border-white/10 [backface-visibility:hidden]">
            <ShaderSurface
              face="front"
              pointer={pointer}
              tilt={shaderTilt}
              reducedMotion={reducedMotion}
              active={!flipped}
            />
            <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="h-9 w-12 rounded-md border border-white/15 bg-[linear-gradient(135deg,#c9ccd3_0%,#8b909a_45%,#d7dae0_100%)] opacity-90 shadow-inner" />
                <span className="font-mono text-[10px] tracking-[0.28em] text-white/45">
                  DEMO
                </span>
              </div>

              <div className="space-y-5">
                <p className="font-mono text-[clamp(1.05rem,4.2vw,1.45rem)] tracking-[0.18em] text-white/95">
                  {displayNumber}
                </p>
                <div className="flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="mb-1 text-[9px] uppercase tracking-[0.22em] text-white/40">
                      Cardholder
                    </p>
                    <p className="truncate font-mono text-sm tracking-wider text-white/90">
                      {displayName}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="mb-1 text-[9px] uppercase tracking-[0.22em] text-white/40">
                      Expires
                    </p>
                    <p className="font-mono text-sm tracking-wider text-white/90">
                      {displayExpiry}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs tracking-[0.18em] text-white/50">
                  vercel
                </span>
                <VisaMark />
              </div>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 overflow-hidden rounded-[18px] border border-white/10 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <ShaderSurface
              face="back"
              pointer={pointer}
              tilt={shaderTilt}
              reducedMotion={reducedMotion}
              active={flipped}
            />
            <div className="relative z-10 flex h-full flex-col pt-6">
              <div className="h-12 w-full bg-black/90" />
              <div className="mt-6 flex items-center justify-end px-6">
                <div className="flex h-10 w-[70%] items-center justify-end rounded-sm bg-[#f4f4f5] px-3">
                  <span className="font-mono text-sm tracking-[0.3em] text-black">
                    {details.cvv || "•••"}
                  </span>
                </div>
              </div>
              <div className="mt-auto space-y-1 px-6 pb-6 text-[10px] leading-relaxed text-white/35">
                <p>
                  Demo card · obviously fake data · not for real transactions.
                </p>
                <p>Authorized for UI previews only.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-5 text-center font-mono text-[10px] tracking-[0.18em] text-white/30 lg:hidden">
        {gyroEnabled
          ? "GYRO ON · DRAG TO TILT · CVV TO FLIP"
          : "DRAG TO TILT · TAP FOR GYRO · CVV TO FLIP"}
      </p>
    </div>
  );
}

function VisaMark() {
  return (
    <svg
      width="54"
      height="18"
      viewBox="0 0 60 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="opacity-80"
    >
      <path d="M23.5 19.5H18.9L21.8 0.5H26.4L23.5 19.5Z" fill="white" />
      <path
        d="M42.3 1C41.3 0.6 39.7 0.2 37.8 0.2C33.2 0.2 30 2.6 30 6C29.9 8.5 32.3 9.9 34 10.8C35.8 11.7 36.4 12.3 36.4 13.1C36.4 14.3 34.9 14.9 33.5 14.9C31.5 14.9 30.4 14.6 28.8 13.9L28.1 13.6L27.4 17.6C28.6 18.1 30.8 18.6 33.1 18.6C38 18.6 41.1 16.2 41.1 12.5C41.1 10.5 39.9 9 37.2 7.7C35.6 6.9 34.6 6.3 34.6 5.4C34.6 4.6 35.5 3.8 37.4 3.8C39 3.7 40.2 4.1 41.1 4.5L41.6 4.7L42.3 1Z"
        fill="white"
      />
      <path
        d="M48.5 13.1C48.9 12 50.3 8.1 50.3 8.1C50.3 8.1 50.6 7.2 50.8 6.6L51.1 8C51.1 8 51.9 12.1 52.1 13.1H48.5ZM55.7 0.5H52.1C50.9 0.5 50 0.8 49.5 2L42.3 19.5H47.3C47.3 19.5 48.1 17.4 48.3 16.9H54.4C54.6 17.6 55 19.5 55 19.5H59.5L55.7 0.5Z"
        fill="white"
      />
      <path
        d="M16.4 0.5L11.8 13.4L11.3 11C10.4 8.2 7.8 5.2 4.9 3.6L9.1 19.5H14.2L21.5 0.5H16.4Z"
        fill="white"
      />
      <path
        d="M7.6 0.5H0.1L0 0.8C5.9 2.2 9.8 6.2 11.3 11L9.7 2C9.4 0.8 8.6 0.5 7.6 0.5Z"
        fill="white"
      />
    </svg>
  );
}
