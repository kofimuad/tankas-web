"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EmptyCard, PageHeader } from "@/components/ui/page-header";
import { TONE, type Tone } from "@/lib/design";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";
import { Icon, type IconName } from "@/components/ui/icon";
import { useAuth } from "@/lib/auth-context";
import { paymentsApi, rewardsApi, type Reward } from "@/lib/api";
import { cn } from "@/lib/utils";

const MOMO_PROVIDERS = [
  { key: "mtn", label: "MTN" },
  { key: "vodafone", label: "Telecel" },
  { key: "airteltigo", label: "AirtelTigo" },
];

// 100 points = GHS 1. Overridden by /payments/rates when that call succeeds.
const DEFAULT_GHS_PER_POINT = 0.01;
const MIN_WITHDRAWAL_POINTS = 500;

function iconFor(reward: Reward): IconName {
  const t = `${reward.reward_type ?? ""} ${reward.name}`.toLowerCase();
  if (t.includes("airtime") || t.includes("data")) return "phone";
  if (t.includes("shirt") || t.includes("tee")) return "shirt";
  if (t.includes("cash") || t.includes("money")) return "money";
  if (t.includes("bag") || t.includes("tote")) return "bag";
  return "gift";
}

function WalletContent() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [tab, setTab] = useState<"catalog" | "cash">("catalog");
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [rate, setRate] = useState(DEFAULT_GHS_PER_POINT);
  const [points, setPoints] = useState(MIN_WITHDRAWAL_POINTS);
  const [momoNumber, setMomoNumber] = useState("");
  const [provider, setProvider] = useState("mtn");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    rewardsApi
      .list()
      .then(setRewards)
      .catch(() => setRewards([]));

    paymentsApi
      .getRates()
      .then((r) => {
        const perPoint = r?.ghs_per_point ?? r?.rate;
        if (typeof perPoint === "number" && perPoint > 0) setRate(perPoint);
      })
      .catch(() => undefined);
  }, []);

  if (!user) return null;

  const balance = user.total_points;
  const cashValue = (balance * rate).toFixed(2);
  const canWithdraw =
    balance >= points && points >= MIN_WITHDRAWAL_POINTS && momoNumber.length >= 9;

  const withdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await paymentsApi.withdrawMomo({
        points,
        momo_number: momoNumber,
        momo_provider: provider,
      });
      toast.success("Withdrawal requested. You'll get a MoMo prompt shortly.");
      await refreshUser();
      router.refresh();
    } catch (err) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "Withdrawal failed.";
      toast.error(detail);
    } finally {
      setBusy(false);
    }
  };

  const redeem = async (reward: Reward) => {
    setBusy(true);
    try {
      await rewardsApi.redeem(reward.id);
      toast.success(`Redeemed ${reward.name}.`);
      await refreshUser();
    } catch (err) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "Could not redeem that reward.";
      toast.error(detail);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-4 lg:px-8 lg:py-7">
      <PageHeader title="Wallet" />

      <section className="flex flex-col gap-2.5 rounded-xl bg-forest p-5 text-on-forest">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-on-forest-muted">
            Your points
          </p>
          <Icon name="wallet" size={22} className="text-on-forest-muted" />
        </div>
        <p className="flex items-baseline gap-2">
          <span className="numeric text-[44px] font-bold leading-none">
            {balance.toLocaleString()}
          </span>
          <span className="text-sm font-extrabold text-on-forest-muted">pts</span>
        </p>
        <p className="text-sm font-bold text-on-forest-muted">
          Worth <span className="text-gold">GHS {cashValue}</span> · {Math.round(1 / rate)} pts = GHS 1
        </p>
        <button
          type="button"
          onClick={() => setTab("cash")}
          className="tk-btn tk-btn-gold mt-1.5 w-full"
        >
          <Icon name="momo" size={20} />
          Cash out to MoMo
        </button>
      </section>

      <div className="tk-seg" role="tablist" aria-label="Wallet view">
        {(
          [
            { key: "catalog", label: "Spend points" },
            { key: "cash", label: "Cash out" },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "catalog" ? (
        rewards.length ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {rewards.map((reward) => {
              const affordable =
                reward.is_available && balance >= reward.cost_in_points;
              const tone = toneFor(reward);
              return (
                <div
                  key={reward.id}
                  className={cn(
                    "tk-card flex flex-col gap-2 p-3",
                    !reward.is_available && "opacity-60",
                  )}
                >
                  <span className={cn("grid h-24 place-items-center rounded-md", TONE[tone].soft)}>
                    <Icon name={iconFor(reward)} size={40} className={TONE[tone].ink} />
                  </span>
                  <p className="font-display text-[17px] font-semibold leading-[22px] text-ink">
                    {reward.name}
                  </p>
                  {reward.description && (
                    <p className="line-clamp-2 text-sm font-semibold text-ink-muted">
                      {reward.description}
                    </p>
                  )}
                  <p className="mt-auto flex items-center gap-1 text-sm font-extrabold text-leaf-ink">
                    <Icon name="zap" size={14} />
                    {reward.cost_in_points.toLocaleString()} pts
                  </p>
                  <button
                    onClick={() => redeem(reward)}
                    disabled={!affordable || busy}
                    className={cn(
                      "tk-btn tk-btn-sm w-full",
                      affordable ? "tk-btn-leaf" : "tk-btn-secondary",
                    )}
                  >
                    <Icon name={affordable ? "gift" : "lock"} size={18} />
                    {!reward.is_available
                      ? "Sold out"
                      : affordable
                        ? "Redeem"
                        : "Need more"}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyCard icon="gift">No rewards available right now.</EmptyCard>
        )
      ) : (
        <form onSubmit={withdraw} className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-extrabold text-ink">Provider</legend>
            <div className="tk-seg">
              {MOMO_PROVIDERS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  aria-pressed={provider === p.key}
                  onClick={() => setProvider(p.key)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-extrabold text-ink">MoMo number</span>
            <span className="tk-field">
              <Icon name="phone" size={20} className="shrink-0 text-ink-muted" />
              <input
                inputMode="tel"
                value={momoNumber}
                onChange={(e) => setMomoNumber(e.target.value)}
                placeholder="024 123 4567"
                className="min-w-0 flex-1 bg-transparent text-base font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink-muted"
              />
            </span>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-extrabold text-ink">Points to cash out</span>
            <span className="tk-field">
              <Icon name="zap" size={20} className="shrink-0 text-leaf-ink" />
              <input
                type="number"
                min={MIN_WITHDRAWAL_POINTS}
                max={balance}
                step={100}
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
                className="min-w-0 flex-1 bg-transparent text-base font-semibold text-ink outline-none"
              />
            </span>
          </label>

          <div className="flex items-center gap-3 rounded-lg bg-gold-soft p-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold text-on-gold">
              <Icon name="cedi" size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[17px] font-semibold text-ink">
                You&apos;ll get GHS {(points * rate).toFixed(2)}
              </span>
              <span className="block text-sm font-semibold text-ink-muted">
                Minimum {MIN_WITHDRAWAL_POINTS.toLocaleString()} pts. Paid through Paystack.
              </span>
            </span>
          </div>

          <button
            type="submit"
            disabled={!canWithdraw || busy}
            className="tk-btn tk-btn-gold w-full"
          >
            <Icon name="momo" size={20} />
            {busy ? "Requesting…" : "Withdraw to MoMo"}
          </button>
        </form>
      )}
    </div>
  );
}

function toneFor(reward: Reward): Tone {
  const t = `${reward.reward_type ?? ""} ${reward.name}`.toLowerCase();
  if (t.includes("airtime")) return "lagoon";
  if (t.includes("data")) return "grape";
  if (t.includes("food") || t.includes("voucher")) return "ember";
  if (t.includes("cash") || t.includes("money")) return "gold";
  return "leaf";
}

export default function RedeemPage() {
  return (
    <AuthGuard>
      <AppShell>
        <WalletContent />
      </AppShell>
    </AuthGuard>
  );
}
