import Link from "next/link";
import type { Issue } from "@/lib/api";
import { cn } from "@/lib/utils";

// A drawn map: real issue positions projected into a box over a stylised
// street grid. No tile server, so it costs almost nothing on prepaid data.

function pinColour(issue: Issue) {
  if (issue.status === "resolved") return "bg-lagoon";
  if (issue.status === "pending_review") return "bg-gold";
  if (issue.priority === "high") return "bg-ember";
  return "bg-leaf";
}

const LEGEND = [
  { label: "Urgent", dot: "bg-ember" },
  { label: "Open", dot: "bg-leaf" },
  { label: "In review", dot: "bg-gold" },
  { label: "Cleaned", dot: "bg-lagoon" },
];

export function IssueMap({ issues }: { issues: Issue[] }) {
  const lats = issues.map((i) => i.latitude);
  const lngs = issues.map((i) => i.longitude);
  const [minLat, maxLat] = [Math.min(...lats), Math.max(...lats)];
  const [minLng, maxLng] = [Math.min(...lngs), Math.max(...lngs)];
  // Keep pins off the edges; a single issue sits in the middle.
  const x = (lng: number) => (maxLng === minLng ? 50 : 10 + ((lng - minLng) / (maxLng - minLng)) * 80);
  const y = (lat: number) => (maxLat === minLat ? 50 : 10 + ((maxLat - lat) / (maxLat - minLat)) * 70);

  return (
    <div className="relative h-[300px] overflow-hidden rounded-xl border-2 border-border bg-[#e3ece2] sm:h-[420px] dark:bg-[#15281f]">
      <div aria-hidden className="absolute inset-x-[-40px] top-[36%] h-3.5 -rotate-[8deg] bg-surface" />
      <div aria-hidden className="absolute inset-x-[-40px] top-[68%] h-2.5 rotate-[5deg] bg-surface" />
      <div aria-hidden className="absolute inset-y-[-40px] left-[38%] w-3 rotate-12 bg-surface" />
      <div aria-hidden className="absolute inset-y-[-40px] left-[72%] w-2 -rotate-6 bg-surface" />
      <div aria-hidden className="absolute -bottom-20 -right-16 h-[220px] w-[280px] rounded-[50%] bg-lagoon-soft" />

      {issues.map((issue) => (
        <Link
          key={issue.id}
          href={`/issues/${issue.id}`}
          aria-label={issue.title}
          title={issue.title}
          style={{ left: `${x(issue.longitude)}%`, top: `${y(issue.latitude)}%` }}
          className={cn(
            "absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_4px_10px_rgba(0,0,0,0.2)] transition-transform hover:scale-110",
            pinColour(issue),
          )}
        />
      ))}

      <ul className="absolute bottom-3 left-3 flex flex-wrap gap-x-3 gap-y-1 rounded-md bg-surface px-3 py-2 text-xs font-extrabold text-ink">
        {LEGEND.map((l) => (
          <li key={l.label} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-full", l.dot)} />
            {l.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
