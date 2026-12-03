"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";
import { Icon } from "@/components/ui/icon";
import { RoundButton } from "@/components/ui/page-header";
import { issuesApi } from "@/lib/api";
import { PRIORITY, type Priority } from "@/lib/design";

const MAX_BYTES = 10 * 1024 * 1024; // Matches the API's 10 MB cap.
const PRIORITIES: Priority[] = ["low", "medium", "high"];

type GpsStatus = "idle" | "locating" | "ready" | "denied";

function ReportContent() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: string; lng: string }>({
    lat: "",
    lng: "",
  });
  const [gps, setGps] = useState<GpsStatus>("idle");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [submitting, setSubmitting] = useState(false);

  const pickPhoto = (file: File) => {
    if (file.size > MAX_BYTES) {
      toast.error("Image too large. Maximum size is 10 MB.");
      return;
    }
    setPhoto(file);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setGps("denied");
      return;
    }
    setGps("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: String(pos.coords.latitude),
          lng: String(pos.coords.longitude),
        });
        setGps("ready");
      },
      () => setGps("denied"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) return toast.error("Add a photo of the issue.");
    if (!coords.lat || !coords.lng) return toast.error("Add a location.");

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("file", photo);
      fd.append("latitude", coords.lat);
      fd.append("longitude", coords.lng);
      fd.append("title", title);
      fd.append("description", description);
      fd.append("priority", priority);

      const issue = await issuesApi.create(fd);
      toast.success(
        issue?.points_assigned
          ? `Reported — worth ${issue.points_assigned} points once cleaned.`
          : "Issue reported. Thanks for flagging it.",
      );
      router.push("/dashboard");
    } catch (err) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "Could not submit the report.";
      toast.error(detail);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="mx-auto w-full max-w-2xl space-y-5 px-4 py-4 lg:px-8 lg:py-7"
    >
      <header className="flex items-center justify-between gap-3">
        <RoundButton onClick={() => router.back()} label="Go back" icon="back" />
        <h1 className="font-display text-[17px] font-semibold text-ink lg:text-[26px]">
          Report a spot
        </h1>
        <span className="flex items-center gap-1 rounded-full bg-leaf-soft px-2.5 py-1.5 text-sm font-extrabold text-leaf-ink">
          <Icon name="zap" size={14} />
          +15
        </span>
      </header>

      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => e.target.files?.[0] && pickPhoto(e.target.files[0])}
      />

      {preview ? (
        <div className="relative h-[260px] overflow-hidden rounded-lg bg-surface-2">
          <span aria-hidden className="pointer-events-none absolute inset-4 z-10 rounded-md [background:linear-gradient(var(--leaf),var(--leaf))_top_left/28px_4px_no-repeat,linear-gradient(var(--leaf),var(--leaf))_top_left/4px_28px_no-repeat,linear-gradient(var(--leaf),var(--leaf))_top_right/28px_4px_no-repeat,linear-gradient(var(--leaf),var(--leaf))_top_right/4px_28px_no-repeat,linear-gradient(var(--leaf),var(--leaf))_bottom_left/28px_4px_no-repeat,linear-gradient(var(--leaf),var(--leaf))_bottom_left/4px_28px_no-repeat,linear-gradient(var(--leaf),var(--leaf))_bottom_right/28px_4px_no-repeat,linear-gradient(var(--leaf),var(--leaf))_bottom_right/4px_28px_no-repeat]" />
          <Image src={preview} alt="" fill className="object-cover" unoptimized />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-sm font-extrabold text-ink shadow-float"
          >
            <Icon name="camera" size={16} />
            Retake
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="flex h-[260px] w-full flex-col items-center justify-center gap-2.5 rounded-lg border-2 border-dashed border-leaf-edge bg-leaf-soft transition-colors hover:bg-leaf-soft/70"
        >
          <span className="grid size-16 place-items-center rounded-full bg-leaf text-on-leaf shadow-[0_4px_0_var(--leaf-edge)]">
            <Icon name="camera" size={30} />
          </span>
          <span className="font-display text-[17px] font-semibold text-ink">Take a photo</span>
          <span className="text-sm font-semibold text-ink-muted">AI reads the waste, weight and location from it</span>
        </button>
      )}

      <div className="tk-card flex items-center gap-3 p-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-md bg-lagoon-soft">
          <Icon name="pin" size={22} className="text-lagoon-ink" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-extrabold text-ink">
            {gps === "ready" ? "Location captured" : "Location required"}
          </p>
          <p className="truncate text-sm font-semibold text-ink-muted">
            {gps === "ready"
              ? `${Number(coords.lat).toFixed(4)}, ${Number(coords.lng).toFixed(4)}`
              : gps === "denied"
                ? "Permission denied — enable location access"
                : "Uses your device GPS"}
          </p>
        </div>
        <button
          type="button"
          onClick={locate}
          disabled={gps === "locating"}
          className="shrink-0 rounded-full bg-leaf-soft px-3.5 py-2 text-sm font-extrabold text-leaf-ink disabled:opacity-60"
        >
          {gps === "locating"
            ? "Locating…"
            : gps === "ready"
              ? "Update"
              : "Use GPS"}
        </button>
      </div>

      <Field label="Title">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Overflowing bins at Circle station"
          className="w-full bg-transparent text-base font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink-muted"
        />
      </Field>

      <Field label="Anything else?">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Describe access, scale and what equipment is needed…"
          className="w-full resize-none bg-transparent py-3 text-base font-semibold leading-relaxed text-ink outline-none placeholder:font-medium placeholder:text-ink-muted"
        />
      </Field>

      <fieldset className="space-y-2">
        <legend className="text-sm font-extrabold text-ink">
          How urgent is it?
        </legend>
        <div className="tk-seg">
          {PRIORITIES.map((p) => {
            const active = priority === p;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={active}
                onClick={() => setPriority(p)}
                className="capitalize"
              >
                {PRIORITY[p].label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Difficulty and points are derived server-side from the photo analysis;
          a moderator can reclassify afterwards. */}
      <p className="flex items-start gap-2.5 rounded-md bg-grape-soft p-3.5 text-sm font-semibold leading-relaxed text-grape-ink">
        <Icon name="ai" size={20} className="shrink-0" />
        Difficulty and points are set automatically from your photo, then
        confirmed by a moderator.
      </p>

      <button
        type="submit"
        disabled={submitting}
        className="tk-btn tk-btn-leaf w-full"
      >
        <Icon name="send" size={20} />
        {submitting ? "Submitting…" : "Submit report · +15 pts"}
      </button>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-extrabold text-ink">{label}</span>
      <span className="tk-field">
        {children}
      </span>
    </label>
  );
}

export default function ReportPage() {
  return (
    <AuthGuard>
      <AppShell>
        <ReportContent />
      </AppShell>
    </AuthGuard>
  );
}
