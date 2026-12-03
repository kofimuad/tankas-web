"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import type { Issue } from "@/lib/api";
import { STATUS, type IssueStatus } from "@/lib/design";
import { ICONS } from "@/components/ui/icon-data";
import type { IconName } from "@/components/ui/icon";

/**
 * Leaflet touches `window` at import time, so this module must only ever be
 * loaded from the browser — callers pull it in via `next/dynamic` with
 * `ssr: false`.
 */

// Resolved from the stylesheet so pins follow the active theme.
function cssVar(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return v || fallback;
}

// Pin colour follows what the spot needs: urgent ones burn ember, open ones are
// leaf, ones waiting on review are gold, and cleared ones turn lagoon.
const PIN_VARS: Record<string, [fill: string, edge: string, on: string]> = {
  high: ["--ember", "--ember-edge", "--on-ember"],
  open: ["--leaf", "--leaf-edge", "--on-leaf"],
  pending_review: ["--gold", "--gold-edge", "--on-gold"],
  resolved: ["--lagoon", "--lagoon-ink", "--on-lagoon"],
  rejected: ["--border-strong", "--ink-muted", "--surface"],
};

const svgBody = (name: IconName) =>
  ICONS[name]
    .map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${v}"`).join(" ")}/>`)
    .join("");

/**
 * A `divIcon` rather than Leaflet's default PNG marker: the bundled icon URLs
 * break under bundlers, and this lets each pin carry its state colour.
 */
function pin(issue: Issue) {
  const key = issue.status === "open" && issue.priority === "high" ? "high" : issue.status;
  const [f, e, o] = PIN_VARS[key] ?? PIN_VARS.open;
  const fill = cssVar(f, "#38e07b");
  const edge = cssVar(e, "#1fa859");
  const on = cssVar(o, "#06110a");
  const ring = cssVar("--surface", "#ffffff");
  const icon: IconName = issue.status === "resolved" ? "check-plain" : key === "high" ? "drain" : "bin";
  return L.divIcon({
    className: "",
    iconSize: [40, 44],
    iconAnchor: [20, 22],
    popupAnchor: [0, -22],
    html: `<span style="display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:${fill};border:3px solid ${ring};box-shadow:0 3px 0 ${edge}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${on}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${svgBody(icon)}</svg></span>`,
  });
}

function meIcon() {
  const color = cssVar("--lagoon", "#2da8ff");
  return L.divIcon({
    className: "",
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: `<span style="display:block;width:18px;height:18px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 0 0 8px ${color}40"></span>`,
  });
}

/** Keeps the viewport on the active centre when the user re-locates. */
function Recenter({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

export default function IssuesMap({
  center,
  issues,
  zoom = 13,
  className,
}: {
  center: [number, number];
  issues: Issue[];
  zoom?: number;
  className?: string;
}) {
  const markers = useMemo(
    () =>
      issues.filter(
        (i) => Number.isFinite(i.latitude) && Number.isFinite(i.longitude),
      ),
    [issues],
  );

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom
      className={className}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Recenter center={center} zoom={zoom} />

      <Marker position={center} icon={meIcon()} />

      {markers.map((issue) => {
        const swatch = STATUS[(issue.status as IssueStatus) ?? "open"];
        return (
          <Marker
            key={issue.id}
            position={[issue.latitude, issue.longitude]}
            icon={pin(issue)}
          >
            <Popup>
              <span className="block max-w-52 font-sans">
                <span className="block font-display text-[15px] font-semibold text-neutral-900">
                  {issue.title}
                </span>
                <span className="mt-0.5 block text-xs font-bold text-neutral-500">
                  {swatch?.label ?? issue.status} · {issue.points_assigned} pts
                </span>
                <Link
                  href={`/issues/${issue.id}`}
                  className="mt-1.5 inline-block text-xs font-extrabold text-[#0a7a3c] underline"
                >
                  Open quest
                </Link>
              </span>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
