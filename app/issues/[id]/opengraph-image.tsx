import { ImageResponse } from "next/og";
import { previewApi } from "@/lib/api";
import { C, OG_SIZE, OgIcon, OgLogo, fetchImage, ogFonts } from "@/lib/og";
import SiteImage from "../../opengraph-image";

export const alt = "A cleanup quest on Tankas";
export const size = OG_SIZE;
export const contentType = "image/png";

const STATUS = {
  open: { label: "Open quest", bg: "#dcf8e6", fg: "#0a7a3c" },
  pending_review: { label: "In review", bg: "#fff3cf", fg: "#8a5a00" },
  resolved: { label: "Cleaned up", bg: "#dcefff", fg: "#0a62a8" },
  rejected: { label: "Closed", bg: "#edf3ec", fg: "#4f6357" },
} as const;

export default async function IssueImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const issue = await previewApi.getIssue(id);
  // Unknown or unreachable issue: share the site-wide card instead of an error.
  if (!issue) return SiteImage();

  const [photo, fonts] = await Promise.all([fetchImage(issue.picture_url), ogFonts()]);
  const status = STATUS[issue.status] ?? STATUS.open;
  const urgent = issue.priority === "high" && issue.status === "open";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          gap: 48,
          padding: 48,
          background: C.forest,
          color: C.onForest,
          fontFamily: "Nunito",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 500,
            height: 534,
            borderRadius: 32,
            overflow: "hidden",
            background: "#183026",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {photo ? (
            <img src={photo} alt="" width={500} height={534} style={{ objectFit: "cover" }} />
          ) : (
            <OgIcon name="leaf" size={120} color={C.onForestMuted} />
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingTop: 8 }}>
          <div style={{ display: "flex", gap: 12 }}>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                background: status.bg,
                color: status.fg,
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {status.label}
            </span>
            {urgent && (
              <span
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  background: "#ffe5da",
                  color: "#b23a10",
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                Urgent
              </span>
            )}
          </div>

          <div
            style={{
              marginTop: 28,
              fontFamily: "Fredoka",
              fontWeight: 600,
              fontSize: issue.title.length > 48 ? 50 : 60,
              lineHeight: 1.08,
              letterSpacing: -1,
              display: "block",
              lineClamp: 3,
            }}
          >
            {issue.title}
          </div>

          {issue.points_assigned > 0 && (
            <div style={{ display: "flex", marginTop: 32 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "14px 24px",
                  borderRadius: 20,
                  background: C.leaf,
                  color: C.onLeaf,
                  boxShadow: `0 5px 0 ${C.leafEdge}`,
                  fontFamily: "Fredoka",
                  fontWeight: 700,
                  fontSize: 40,
                }}
              >
                <OgIcon name="zap" size={34} color={C.onLeaf} strokeWidth={2.5} />
                +{issue.points_assigned} pts
              </div>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
            <OgLogo size={48} />
            <span style={{ fontSize: 26, fontWeight: 700, color: C.onForestMuted }}>Join the cleanup</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
