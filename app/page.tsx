"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  type CardDetails,
} from "@/components/credit-card/CreditCard";
import { CardForm } from "@/components/credit-card/CardForm";
import { AmbientBackground } from "@/components/credit-card/AmbientBackground";

const DEMO: CardDetails = {
  cardNumber: "4242 4242 4242 4242",
  cardHolder: "JANE DOE",
  expiryMonth: "12",
  expiryYear: "28",
  cvv: "123",
};

export default function HomePage() {
  const [details, setDetails] = useState<CardDetails>(DEMO);
  const [flipped, setFlipped] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#050506] text-white">
      <AmbientBackground reducedMotion={reducedMotion} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.28]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 35%, black 20%, transparent 75%)",
        }}
      />

      <main className="relative mx-auto grid min-h-dvh w-full max-w-5xl grid-cols-1 content-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-x-16 lg:gap-y-8 lg:py-16">
        <header className="space-y-3 lg:col-start-1 lg:row-start-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-white/40">
            vercel · vgpu
          </p>
          <h1 className="text-[clamp(2.4rem,7vw,3.75rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
            Card
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-white/55 sm:text-[15px]">
            Idle 3D float, drifting holographic sheen, and touch/gyro tilt —
            with animated CSS fallbacks when WebGPU is unavailable.
          </p>
        </header>

        <section className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <CreditCard
            details={details}
            flipped={flipped}
            reducedMotion={reducedMotion}
          />
          <p className="mt-6 hidden text-center font-mono text-[10px] tracking-[0.22em] text-white/30 lg:block">
            IDLE FLOAT · MOVE / DRAG TO TILT · CVV TO FLIP
          </p>
        </section>

        <section className="rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:p-6 lg:col-start-1 lg:row-start-2">
          <CardForm
            details={details}
            onChange={setDetails}
            onCvvFocus={() => setFlipped(true)}
            onCvvBlur={() => setFlipped(false)}
          />
          <p className="mt-4 text-[11px] leading-relaxed text-white/35">
            Fake Stripe-style test number only. Focus CVV to flip the card. On
            phones, drag the card or tap once to enable gyro where supported.
          </p>
        </section>
      </main>
    </div>
  );
}
