import { ImageResponse } from "next/og";
import { C, OG_SIZE, OgIcon, OgLogo, ogFonts } from "@/lib/og";

// The card WhatsApp, iMessage, Slack, X and friends show when someone shares
// a Tankas link. Child routes without their own image inherit this one.
export const alt = "Tankas: clean your street, get paid for it. Report rubbish, join cleanups and earn cedis to your MoMo.";
export const size = OG_SIZE;
export const contentType = "image/png";

const REWARDS = [
  { icon: "camera", label: "Report a spot", reward: "+15 pts", tile: C.leaf, on: C.onLeaf, edge: C.leafEdge },
  { icon: "users", label: "Join a cleanup", reward: "10–60 pts", tile: C.lagoon, on: C.onLagoon, edge: "#0a62a8" },
  { icon: "recycle", label: "Deliver to a depot", reward: "GHS 2 / kg", tile: C.gold, on: C.onGold, edge: C.goldEdge },
] as const;

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: "0 72px",
          background: C.forest,
          color: C.onForest,
          fontFamily: "Nunito",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <OgLogo size={60} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 40,
              fontFamily: "Fredoka",
              fontWeight: 700,
              fontSize: 66,
              lineHeight: 1.02,
              letterSpacing: -2,
            }}
          >
            <span>Clean your street.</span>
            <span style={{ color: C.gold }}>Get paid for it.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 30, fontWeight: 600, color: C.onForestMuted, lineHeight: 1.35 }}>
            Report rubbish, rally your neighbours and earn cedis to your MoMo.
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 420 }}>
          {REWARDS.map((r) => (
            <div
              key={r.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "18px 22px",
                borderRadius: 24,
                background: "rgba(255,255,255,0.08)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 60,
                  height: 60,
                  borderRadius: 16,
                  background: r.tile,
                  boxShadow: `0 4px 0 ${r.edge}`,
                }}
              >
                <OgIcon name={r.icon} size={32} color={r.on} />
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontFamily: "Fredoka", fontWeight: 600, fontSize: 30 }}>{r.label}</span>
                <span style={{ fontSize: 26, fontWeight: 700, color: r.tile === C.gold ? C.gold : C.leaf }}>
                  {r.reward}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
