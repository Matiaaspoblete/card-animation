"use client";

import type { CardDetails } from "./CreditCard";
import { cn } from "@/lib/utils";

type CardFormProps = {
  details: CardDetails;
  onChange: (next: CardDetails) => void;
  onCvvFocus: () => void;
  onCvvBlur: () => void;
};

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  const parts: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    parts.push(digits.slice(i, i + 4));
  }
  return parts.join(" ");
}

const fieldClass = cn(
  "h-10 w-full rounded-md border border-white/10 bg-white/[0.03] px-3 font-mono text-sm text-white",
  "placeholder:text-white/30 outline-none transition-[border-color,box-shadow]",
  "focus-visible:border-white/30 focus-visible:ring-2 focus-visible:ring-white/10",
);

const labelClass = "mb-1.5 block text-[11px] uppercase tracking-[0.18em] text-white/45";

export function CardForm({
  details,
  onChange,
  onCvvFocus,
  onCvvBlur,
}: CardFormProps) {
  const months = Array.from({ length: 12 }, (_, i) =>
    String(i + 1).padStart(2, "0"),
  );
  const year = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) =>
    String(year + i).slice(-2),
  );

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => event.preventDefault()}
      autoComplete="off"
    >
      <div>
        <label htmlFor="cardNumber" className={labelClass}>
          Card number
        </label>
        <input
          id="cardNumber"
          name="cardNumber"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          maxLength={19}
          className={fieldClass}
          value={details.cardNumber}
          placeholder="4242 4242 4242 4242"
          onChange={(event) =>
            onChange({
              ...details,
              cardNumber: formatCardNumber(event.target.value),
            })
          }
        />
      </div>

      <div>
        <label htmlFor="cardHolder" className={labelClass}>
          Cardholder
        </label>
        <input
          id="cardHolder"
          name="cardHolder"
          autoComplete="off"
          spellCheck={false}
          className={fieldClass}
          value={details.cardHolder}
          placeholder="JANE DOE"
          onChange={(event) =>
            onChange({
              ...details,
              cardHolder: event.target.value.toUpperCase().slice(0, 26),
            })
          }
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label htmlFor="expiryMonth" className={labelClass}>
            Month
          </label>
          <select
            id="expiryMonth"
            className={fieldClass}
            value={details.expiryMonth}
            onChange={(event) =>
              onChange({ ...details, expiryMonth: event.target.value })
            }
          >
            {months.map((month) => (
              <option key={month} value={month} className="bg-neutral-950">
                {month}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="expiryYear" className={labelClass}>
            Year
          </label>
          <select
            id="expiryYear"
            className={fieldClass}
            value={details.expiryYear}
            onChange={(event) =>
              onChange({ ...details, expiryYear: event.target.value })
            }
          >
            {years.map((y) => (
              <option key={y} value={y} className="bg-neutral-950">
                {y}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cvv" className={labelClass}>
            CVV
          </label>
          <input
            id="cvv"
            name="cvv"
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            className={fieldClass}
            value={details.cvv}
            placeholder="123"
            onChange={(event) =>
              onChange({
                ...details,
                cvv: event.target.value.replace(/\D/g, "").slice(0, 3),
              })
            }
            onFocus={onCvvFocus}
            onBlur={onCvvBlur}
          />
        </div>
      </div>
    </form>
  );
}
