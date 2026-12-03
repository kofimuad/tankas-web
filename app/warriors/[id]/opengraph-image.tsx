import { ImageResponse } from "next/og";
import { previewApi } from "@/lib/api";
import { C, OG_SIZE, OgLogo, fetchImage, initialsOf, ogFonts } from "@/lib/og";
import SiteImage from "../../opengraph-image";

export const alt = "A Warrior's profile on Tankas";
export const size = OG_SIZE;
export const contentType = "image/png";

const TIER = {
  bronze: { label: "Bronze", ring: C.bronze },
  silver: { label: "Silver", ring: C.silver },
  gold: { label: "Gold", ring: C.gold },
} as const;

export default async function WarriorImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const w = await previewApi.getWarrior(id);
  if (!w) return SiteImage();

  const [avatar, fonts] = await Promise.all([fetchImage(w.avatar_url), ogFonts()]);
  const name = w.display_name || w.username;
  const tier = TIER[w.badge_tier] ?? TIER.bronze;
  const stats = [
    { value: Number(w.total_points).toLocaleString("en-GB"), label: "points", color: C.gold },
    { value: `${Math.round(Number(w.total_kg_collected) || 0).toLocaleString("en-GB")} kg`, label: "collected", color: C.leaf },
    { value: String(w.tasks_completed ?? 0), label: "cleanups", color: C.lagoon },
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "56px 72px",
          background: C.forest,
          color: C.onForest,
          fontFamily: "Nunito",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 200,
              height: 200,
              borderRadius: 999,
              border: `8px solid ${tier.ring}`,
              background: "#183026",
              overflow: "hidden",
              fontFamily: "Fredoka",
              fontWeight: 700,
              fontSize: 76,
            }}
          >
            {avatar ? (
              <img src={avatar} alt="" width={184} height={184} style={{ objectFit: "cover" }} />
            ) : (
              initialsOf(name)
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontFamily: "Fredoka", fontWeight: 700, fontSize: 68, letterSpacing: -1, lineHeight: 1.05 }}>
              {name}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14, fontSize: 30, fontWeight: 700, color: C.onForestMuted }}>
              <span style={{ padding: "6px 18px", borderRadius: 999, background: tier.ring, color: C.onGold }}>
                {tier.label} tier
              </span>
              {w.rank ? <span>#{w.rank} on the leaderboard</span> : null}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 20, marginTop: 48 }}>
          {stats.map((s) => (
            <div
              key={s.label}
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                padding: "22px 28px",
                borderRadius: 24,
                background: "rgba(255,255,255,0.08)",
              }}
            >
              <span style={{ fontFamily: "Fredoka", fontWeight: 700, fontSize: 52, color: s.color }}>{s.value}</span>
              <span style={{ fontSize: 26, fontWeight: 700, color: C.onForestMuted }}>{s.label}</span>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
          <OgLogo size={48} />
          <span style={{ fontSize: 28, fontWeight: 700, color: C.onForestMuted }}>Clean your street. Get paid for it.</span>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
