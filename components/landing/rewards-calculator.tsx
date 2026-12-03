"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";

// Rates mirror the backend: GHS 2 per kg delivered, 100 pts = GHS 1,
// withdrawals from 500 pts.
const GHS_PER_KG = 2;
const PTS_PER_GHS = 100;
const MIN_WITHDRAWAL_PTS = 500;

function Stepper({
  value,
  unit,
  label,
  onDown,
  onUp,
}: {
  value: string;
  unit: string;
  label: string;
  onDown: () => void;
  onUp: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onDown}
        aria-label={`Less ${label}`}
        className="grid size-12 shrink-0 place-items-center rounded-md border-2 border-border-strong bg-surface text-ink"
      >
        <Icon name="minus" size={22} />
      </button>
      <p className="flex-1 text-center" aria-live="polite">
        <span className="numeric font-display text-[40px] font-semibold leading-none text-ink">{value}</span>
        <span className="text-base font-extrabold text-ink-muted"> {unit}</span>
      </p>
      <button
        type="button"
        onClick={onUp}
        aria-label={`More ${label}`}
        className="tk-btn tk-btn-leaf size-12 shrink-0 !px-0"
      >
        <Icon name="plus" size={22} />
      </button>
    </div>
  );
}

function Payout({ ghs }: { ghs: number }) {
  return (
    <p className="flex items-baseline justify-between rounded-md bg-gold px-4 py-3.5 text-on-gold">
      <span className="text-[15px] font-extrabold">To your MoMo</span>
      <span className="numeric font-display text-[28px] font-bold">GHS {ghs.toFixed(2)}</span>
    </p>
  );
}

export function RewardsCalculator() {
  const [kg, setKg] = useState(8);
  const [pts, setPts] = useState(1200);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="tk-card flex flex-col gap-4 p-5">
        <h3 className="font-display text-xl font-semibold text-ink">Deliver to a depot</h3>
        <Stepper
          value={String(kg)}
          unit="kg"
          label="weight"
          onDown={() => setKg((v) => Math.max(1, v - 1))}
          onUp={() => setKg((v) => Math.min(200, v + 1))}
        />
        <Payout ghs={kg * GHS_PER_KG} />
        <p className="text-sm font-bold text-ink-muted">
          GHS {GHS_PER_KG} for every kilo of plastic or metal, weighed at a registered depot.
        </p>
      </div>

      <div className="tk-card flex flex-col gap-4 p-5">
        <h3 className="font-display text-xl font-semibold text-ink">Cash out your points</h3>
        <Stepper
          value={pts.toLocaleString()}
          unit="pts"
          label="points"
          onDown={() => setPts((v) => Math.max(MIN_WITHDRAWAL_PTS, v - 100))}
          onUp={() => setPts((v) => Math.min(20000, v + 100))}
        />
        <Payout ghs={pts / PTS_PER_GHS} />
        <p className="text-sm font-bold text-ink-muted">
          {PTS_PER_GHS} pts = GHS 1. Cash out from {MIN_WITHDRAWAL_PTS} pts.
        </p>
      </div>

      <div className="flex flex-col gap-3.5 rounded-lg bg-forest p-5 text-on-forest">
        <h3 className="font-display text-xl font-semibold">Paid where you already are</h3>
        <p className="text-base font-semibold leading-relaxed text-on-forest-muted">
          Withdrawals go to Mobile Money. Add your number only when you first cash out.
        </p>
        <ul className="mt-auto flex flex-col gap-2 font-extrabold">
          {["MTN MoMo", "Telecel Cash", "AirtelTigo Money"].map((n) => (
            <li key={n} className="flex items-center gap-2.5 rounded-md bg-white/8 px-3.5 py-3">
              <Icon name="momo" size={18} className="text-gold" />
              {n}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
