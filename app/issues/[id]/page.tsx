"use client";

import { use, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";
import { Icon } from "@/components/ui/icon";
import { ImageLightbox } from "@/components/image-lightbox";
import { Pill } from "@/components/ui/pill";
import {
  DIFFICULTY,
  PRIORITY,
  STATUS,
  type Difficulty,
  type IssueStatus,
  type Priority,
} from "@/lib/design";
import {
  commentsApi,
  issuesApi,
  pledgesApi,
  volunteersApi,
  type Comment,
  type Issue,
  type Pledge,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/design";

function apiError(err: unknown, fallback: string) {
  return (
    (err as { response?: { data?: { detail?: string } } })?.response?.data
      ?.detail ?? fallback
  );
}

function IssueDetail({ issueId }: { issueId: string }) {
  const router = useRouter();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [pledges, setPledges] = useState<Pledge[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [pledgeOpen, setPledgeOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const [issueData, pledgeData, commentData] = await Promise.all([
        issuesApi.getById(issueId),
        pledgesApi.getByIssue(issueId).catch(() => null),
        commentsApi.getByIssue(issueId).catch(() => null),
      ]);
      setIssue(issueData);
      setPledges(pledgeData?.pledges ?? []);
      setComments(commentData?.comments ?? []);
    } catch {
      toast.error("Could not load that issue.");
      router.push("/issues");
    } finally {
      setLoading(false);
    }
  }, [issueId, router]);

  useEffect(() => {
    load();
  }, [load]);

  const join = async () => {
    setJoining(true);
    try {
      await volunteersApi.join(issueId);
      toast.success("You've joined the cleanup group.");
      load();
    } catch (err) {
      toast.error(apiError(err, "Could not join this cleanup."));
    } finally {
      setJoining(false);
    }
  };

  const postComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content) return;
    setDraft("");
    try {
      const created = await commentsApi.create(issueId, content);
      setComments((c) => [created, ...c]);
    } catch (err) {
      setDraft(content);
      toast.error(apiError(err, "Could not post that comment."));
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-4 p-4">
        <div className="skeleton h-62" />
        <div className="skeleton h-40" />
      </div>
    );
  }

  if (!issue) return null;

  const status = STATUS[(issue.status as IssueStatus) ?? "open"] ?? STATUS.open;
  const priority = PRIORITY[(issue.priority as Priority) ?? "medium"];
  const difficulty = DIFFICULTY[(issue.difficulty as Difficulty) ?? "medium"];
  const labels = issue.ai_labels ?? [];

  return (
    <div className="mx-auto w-full max-w-2xl pb-[calc(var(--tabbar-height)+5.5rem)] lg:pb-8">
      <div className="relative h-[280px] w-full bg-surface-2 lg:mt-6 lg:overflow-hidden lg:rounded-xl">
        {issue.picture_url && (
          <Image
            src={issue.picture_url}
            alt=""
            fill
            sizes="(min-width: 1024px) 672px, 100vw"
            className="cursor-zoom-in object-cover"
            onClick={() => setPhotoOpen(true)}
            priority
          />
        )}
        <button
          onClick={() => router.back()}
          aria-label="Go back"
          className="absolute left-4 top-4 grid size-11 place-items-center rounded-full bg-surface text-ink shadow-float"
        >
          <Icon name="back" size={22} />
        </button>
      </div>

      <div className="relative -mt-6 space-y-5 rounded-t-xl bg-canvas px-4 pb-4 pt-5 lg:mt-0 lg:px-0">
        <div className="flex flex-wrap gap-1.5">
          <Pill label={status.label} {...swatch(status)} />
          {priority && (
            <Pill label={`${priority.label} priority`} {...swatch(priority)} />
          )}
          {difficulty && <Pill label={difficulty.label} {...swatch(difficulty)} />}
        </div>

        <div>
          <h1 className="font-display text-[26px] font-semibold leading-[30px] text-ink">
            {issue.title}
          </h1>
          {issue.display_name && (
            <p className="mt-1 text-sm font-semibold text-ink-muted">
              Reported by {issue.display_name}
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <RewardTile value={`+${issue.points_assigned}`} label="pts for the crew" tone="bg-leaf-soft" ink="text-leaf-ink" />
          <RewardTile value="GHS 2" label="per kg collected" tone="bg-gold-soft" ink="text-gold-ink" />
          <RewardTile
            value={issue.ai_confidence_score ? `${Math.round(issue.ai_confidence_score * 100)}%` : "—"}
            label="AI confidence"
            tone="bg-lagoon-soft"
            ink="text-lagoon-ink"
          />
        </div>

        {issue.description && (
          <p className="text-base font-medium leading-relaxed text-ink-muted">
            {issue.description}
          </p>
        )}

        {labels.length > 0 && (
          <section className="space-y-2">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
              <Icon name="ai" size={18} className="text-grape-ink" />
              What the photo shows
            </p>
            <div className="flex flex-wrap gap-1.5">
              {labels.map((label) => (
                <span
                  key={label}
                  className="rounded-full bg-grape-soft px-2.5 py-1.5 text-xs font-extrabold capitalize text-grape-ink"
                >
                  {label}
                </span>
              ))}
            </div>
          </section>
        )}

        {pledges.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="font-display text-[21px] font-semibold text-ink">
              Pledges
            </h2>
            {pledges.map((p) => (
              <div
                key={p.id}
                className="tk-card flex items-center gap-3 p-3"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-grape-soft">
                  <Icon
                    name={p.pledge_type === "money" ? "money" : p.pledge_type === "volunteer" ? "users" : "package"}
                    size={22}
                    className="text-grape-ink"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-extrabold text-ink">
                    {p.description || p.pledge_type}
                  </span>
                  <span className="block text-sm font-semibold capitalize text-ink-muted">
                    {p.pledger_name ? `${p.pledger_name} · ` : ""}
                    {p.pledge_type}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold capitalize",
                    p.status === "fulfilled"
                      ? "bg-lagoon-soft text-lagoon-ink"
                      : "bg-gold-soft text-gold-ink",
                  )}
                >
                  {p.status}
                </span>
              </div>
            ))}
          </section>
        )}

        <section className="space-y-3">
          <h2 className="font-display text-[21px] font-semibold text-ink">
            Comments{comments.length ? ` (${comments.length})` : ""}
          </h2>

          <form onSubmit={postComment} className="flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add a comment…"
              aria-label="Comment"
              className="tk-field min-w-0 flex-1 text-base font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink-muted"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Post comment"
              className="tk-btn tk-btn-leaf size-[52px] shrink-0 px-0"
            >
              <Icon name="send" size={20} />
            </button>
          </form>

          {comments.map((c) => (
            <div key={c.comment_id} className="flex gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-leaf-soft text-xs font-extrabold text-leaf-ink">
                {initials(c.author.display_name || c.author.username)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-ink">
                  {c.author.display_name || c.author.username}
                </span>
                <span className="block text-base leading-relaxed text-ink-muted">
                  {c.content}
                </span>
              </span>
            </div>
          ))}
        </section>
      </div>

      {/* Sticky action bar — the primary intent of the screen. */}
      {/* Pinned above the tab bar, not under it: both were fixed to bottom-0
          and the nav (z-50) won, hiding these controls entirely. */}
      <div className="fixed inset-x-0 bottom-[var(--tabbar-height)] z-40 flex items-center gap-2.5 bg-surface px-4 pb-3 pt-3 shadow-float lg:static lg:bottom-auto lg:bg-transparent lg:px-0 lg:pt-2 lg:shadow-none">
        <button
          type="button"
          onClick={() => setPledgeOpen(true)}
          aria-label="Make a pledge"
          className="tk-btn tk-btn-secondary shrink-0"
        >
          <Icon name="pledge" size={20} />
          <span className="hidden min-[380px]:inline">Pledge</span>
        </button>
        <button
          onClick={join}
          disabled={joining || issue.status === "resolved"}
          className="tk-btn tk-btn-ember flex-1"
        >
          <Icon name="users" size={20} />
          {issue.status === "resolved"
            ? "Already resolved"
            : joining
              ? "Joining…"
              : `Join cleanup · +${issue.points_assigned} pts`}
        </button>
      </div>

      {photoOpen && issue.picture_url && (
        <ImageLightbox
          src={issue.picture_url}
          alt={issue.title}
          caption={issue.title}
          onClose={() => setPhotoOpen(false)}
        />
      )}

      {pledgeOpen && (
        <PledgeDialog
          issueId={issueId}
          onClose={() => setPledgeOpen(false)}
          onCreated={load}
        />
      )}
    </div>
  );
}

const PLEDGE_TYPES = ["money", "equipment", "volunteer", "other"] as const;

/** Bottom sheet on mobile, centred dialog from `sm` up. */
function PledgeDialog({
  issueId,
  onClose,
  onCreated,
}: {
  issueId: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [type, setType] = useState<(typeof PLEDGE_TYPES)[number]>("money");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await pledgesApi.create(issueId, {
        pledge_type: type,
        description,
        ...(type === "money" && amount ? { amount: Number(amount) } : {}),
      });
      toast.success("Pledge recorded. Thank you.");
      onCreated();
      onClose();
    } catch (err) {
      toast.error(apiError(err, "Could not create that pledge."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Make a pledge"
      className="fixed inset-0 z-50 flex items-end justify-center bg-scrim p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="w-full max-w-md space-y-4 rounded-t-xl bg-surface p-5 pb-8 sm:rounded-xl sm:pb-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[21px] font-semibold text-ink">
            Make a pledge
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 place-items-center rounded-full bg-surface-2 text-ink"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {PLEDGE_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={cn(
                "rounded-md border-2 py-3 text-sm font-extrabold capitalize transition-colors",
                type === t
                  ? "border-leaf-edge bg-leaf-soft text-leaf-ink"
                  : "border-border bg-surface text-ink-muted",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {type === "money" && (
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-extrabold text-ink">
              Amount (GHS)
            </span>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="tk-field text-base font-semibold text-ink outline-none"
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-extrabold text-ink">
            Description
          </span>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What are you pledging?"
            className="tk-field resize-none py-3 text-base font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink-muted"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="tk-btn tk-btn-leaf w-full"
        >
          {saving ? "Saving…" : "Confirm pledge"}
        </button>
      </form>
    </div>
  );
}

const swatch = (s: { text: string; dot: string; soft: string }) => ({
  text: s.text,
  dot: s.dot,
  soft: s.soft,
});

function RewardTile({ value, label, tone, ink }: { value: string; label: string; tone: string; ink: string }) {
  return (
    <div className={cn("rounded-md p-2.5", tone)}>
      <span className={cn("numeric block text-[22px] font-semibold leading-7", ink)}>{value}</span>
      <span className="block text-xs font-extrabold text-ink">{label}</span>
    </div>
  );
}

export default function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // `params` is a promise in this version — unwrapped with React's `use`.
  const { id } = use(params);
  return (
    <AuthGuard>
      <AppShell>
        <IssueDetail issueId={id} />
      </AppShell>
    </AuthGuard>
  );
}
