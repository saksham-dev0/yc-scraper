import type { ComponentType, ReactNode, SVGProps } from "react";

import { cn } from "@/components/panelo-ui/lib/utils";

export const panel = "rounded-[18px] bg-card text-card-foreground ring-1 ring-border/70 shadow-[0_1px_2px_rgb(0_0_0/0.03)]";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** A KPI tile: tinted icon, label, the figure, and a caption under it. */
export function StatCard({
  icon: IconCmp,
  tone,
  label,
  value,
  caption,
  children,
}: {
  icon: Icon;
  tone: "violet" | "blue" | "green" | "orange" | "cyan";
  label: string;
  value: ReactNode;
  caption?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className={cn(panel, "flex min-w-0 flex-col gap-3 p-4")}>
      <header className="flex items-center gap-2.5">
        <span
          aria-hidden
          className="grid size-7 place-items-center rounded-lg ring-1 ring-inset"
          style={{
            background: `var(--tone-${tone}-bg)`,
            color: `var(--tone-${tone}-fg)`,
            boxShadow: `inset 0 0 0 1px var(--tone-${tone}-border)`,
          }}
        >
          <IconCmp className="size-4" />
        </span>
        <h3 className="text-[13px] font-medium text-foreground/60">{label}</h3>
      </header>
      <div className="text-[28px] leading-8 font-semibold tracking-[-0.02em] tabular-nums">{value}</div>
      {children}
      {caption ? <p className="text-[12.5px] leading-4 text-foreground/50">{caption}</p> : null}
    </section>
  );
}

/** Progress as a row of ticks (Panelo's close meter): filled ticks for done, the next one pulsing while it runs. */
export function TickMeter({
  value,
  total,
  ticks = 40,
  running,
  className,
}: {
  value: number;
  total: number;
  ticks?: number;
  running?: boolean;
  className?: string;
}) {
  const ratio = total > 0 ? Math.min(1, value / total) : 0;
  const filled = Math.round(ratio * ticks);
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      className={cn("flex h-5 items-stretch gap-[3px]", className)}
    >
      {Array.from({ length: ticks }, (_, i) => (
        <span
          key={i}
          className={cn(
            "flex-1 rounded-[2px] transition-colors duration-300",
            i < filled ? "bg-tone-violet-solid" : "bg-foreground/[0.08]",
            running && i === filled && "animate-pulse bg-tone-violet-solid/50"
          )}
        />
      ))}
    </div>
  );
}

/** A thin split bar: the share with emails against the rest. */
export function SplitBar({ parts }: { parts: { value: number; color: string; label: string }[] }) {
  const total = parts.reduce((n, p) => n + p.value, 0);
  return (
    <div className="flex h-1.5 w-full gap-[3px] overflow-hidden rounded-full" aria-hidden>
      {total === 0 ? (
        <span className="flex-1 rounded-full bg-foreground/[0.08]" />
      ) : (
        parts
          .filter((p) => p.value > 0)
          .map((p) => (
            <span
              key={p.label}
              className="rounded-full transition-[flex-grow] duration-500"
              style={{ flexGrow: p.value, background: p.color }}
            />
          ))
      )}
    </div>
  );
}

export function EmptyChart({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex h-full flex-col gap-5">
      <h2 className="text-base leading-6 font-medium tracking-tight">{title}</h2>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
        <svg viewBox="0 0 120 120" className="size-24 text-foreground/[0.07]" aria-hidden>
          <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="14" strokeDasharray="6 4" />
        </svg>
        <p className="max-w-[220px] text-[13px] leading-5 text-foreground/50">{children}</p>
      </div>
    </section>
  );
}
