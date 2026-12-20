import type { ComponentProps, ReactNode } from "react";

import { cn } from "./cn";

/* Feedback: Alert, ProgressBar, Spinner, Skeleton. */

type AlertTone = "info" | "success" | "warning" | "danger";

const ALERT: Record<AlertTone, { box: string; glyph: string; mark: string; role: "status" | "alert" }> = {
  info: {
    box: "bg-[color-mix(in_srgb,var(--accent-blue)_12%,transparent)] border-[color-mix(in_srgb,var(--accent-blue)_40%,transparent)]",
    glyph: "text-z-blue-text",
    mark: "ⓘ",
    role: "status",
  },
  success: {
    box: "bg-[color-mix(in_srgb,var(--success)_10%,transparent)] border-[color-mix(in_srgb,var(--success)_35%,transparent)]",
    glyph: "text-z-success-text",
    mark: "✓",
    role: "status",
  },
  warning: {
    box: "bg-[color-mix(in_srgb,var(--warning)_10%,transparent)] border-[color-mix(in_srgb,var(--warning)_35%,transparent)]",
    glyph: "text-z-warning",
    mark: "!",
    role: "alert",
  },
  danger: {
    box: "bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] border-[color-mix(in_srgb,var(--danger)_35%,transparent)]",
    glyph: "text-z-danger-text",
    mark: "×",
    role: "alert",
  },
};

/** Info and success are polite (role=status); warning and danger interrupt (role=alert). */
export function Alert({ tone = "info", className, children }: { tone?: AlertTone; className?: string; children: ReactNode }) {
  const a = ALERT[tone];
  return (
    <div role={a.role} className={cn("flex gap-2.5 rounded-[10px] border px-3 py-2.5 text-z-ui", a.box, className)}>
      <span aria-hidden className={cn("shrink-0", a.glyph)}>
        {a.mark}
      </span>
      <span>{children}</span>
    </div>
  );
}

export function ProgressBar({
  label,
  value,
  max = 100,
  className,
}: {
  label: string;
  value: number;
  max?: number;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex justify-between text-z-caption text-z-fg-secondary">
        <span>{label}</span>
        <span className="font-z-mono">{Math.round(pct)}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        className="h-1.5 overflow-hidden rounded-full bg-z-hover"
      >
        <div
          className="h-full rounded-full bg-z-blue transition-[width] duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/** 16px ring with a violet segment: violet means the AI is working. */
export function Spinner({ label, className }: { label?: ReactNode; className?: string }) {
  return (
    <span role="status" className={cn("inline-flex items-center gap-2.5 text-z-ui text-z-fg-secondary", className)}>
      <span aria-hidden className="size-4 shrink-0 animate-spin rounded-full border-2 border-z-line-strong border-t-z-violet" />
      {label ?? <span className="sr-only">Loading</span>}
    </span>
  );
}

/** A placeholder block. Use `strong` for the brighter (#262626) line, e.g. a title. */
export function Skeleton({ className, strong, ...props }: ComponentProps<"div"> & { strong?: boolean }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-z-sm", strong ? "bg-z-hover" : "bg-z-raised", className)}
      {...props}
    />
  );
}
