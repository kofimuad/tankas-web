"use client";

import { useEffect, useMemo, useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";
import { IssueCard } from "@/components/issue-card";
import { Icon } from "@/components/ui/icon";
import { EmptyCard, PageHeader, ViewToggle } from "@/components/ui/page-header";
import { issuesApi, type Issue } from "@/lib/api";
import { cn } from "@/lib/utils";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "pending_review", label: "In review" },
  { key: "resolved", label: "Resolved" },
] as const;

function IssuesContent() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("open");

  useEffect(() => {
    issuesApi
      .getAll()
      .then(setIssues)
      .catch(() => setIssues([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues.filter((i) => {
      if (status !== "all" && i.status !== status) return false;
      if (!q) return true;
      return (
        i.title.toLowerCase().includes(q) ||
        (i.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [issues, status, search]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-4 lg:px-8 lg:py-7">
      <PageHeader
        title="Quests near you"
        subtitle={`${filtered.length} quest${filtered.length === 1 ? "" : "s"} found`}
        actions={<ViewToggle current="list" />}
      />

      <label className="flex h-[52px] items-center gap-2.5 rounded-full border-2 border-border bg-surface px-4 focus-within:border-leaf-edge">
        <Icon name="search" size={20} className="shrink-0 text-ink-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search streets, markets, beaches"
          aria-label="Search quests"
          className="min-w-0 flex-1 bg-transparent text-base font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink-muted"
        />
      </label>

      <div
        role="tablist"
        aria-label="Filter by status"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {FILTERS.map((f) => {
          const active = status === f.key;
          return (
            <button
              key={f.key}
              role="tab"
              aria-selected={active}
              onClick={() => setStatus(f.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-extrabold transition-colors",
                active
                  ? "bg-leaf-soft text-leaf-ink"
                  : "bg-surface-2 text-ink-muted hover:text-ink",
              )}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-64" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      ) : (
        <EmptyCard icon="search">No quests match these filters.</EmptyCard>
      )}
    </div>
  );
}

export default function IssuesPage() {
  return (
    <AuthGuard>
      <AppShell>
        <IssuesContent />
      </AppShell>
    </AuthGuard>
  );
}
