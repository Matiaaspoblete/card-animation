"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  type CardDetails,
} from "@/components/credit-card/CreditCard";
import { CardForm } from "@/components/credit-card/CardForm";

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
    <div className="relative min-h-dvh overflow-hidden bg-black text-white">
      <main className="relative mx-auto grid min-h-dvh w-full max-w-5xl grid-cols-1 content-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-x-16 lg:gap-y-8 lg:py-16">
        <header className="space-y-3 lg:col-start-1 lg:row-start-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-white/40">
            vercel · vgpu
          </p>
          <h1 className="text-[clamp(2.4rem,7vw,3.75rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
            Card
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-white/55 sm:text-[15px]">
            A flipping card on plain black — mesh gradient and iridescent sheen
            live on the card surface, with animated CSS fallbacks when WebGPU is
            unavailable.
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
