"use client";

import { useEffect, type ComponentType, type ReactNode, type SVGProps } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";

import { cn } from "@/components/panelo-ui/lib/utils";

export const panel = "rounded-[18px] bg-card text-card-foreground ring-1 ring-border/70 shadow-[0_1px_2px_rgb(0_0_0/0.03)]";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
const EASE = [0.22, 1, 0.36, 1] as const;
const nf = new Intl.NumberFormat("en-US");

/** A number that counts to its new value on a spring instead of jumping. */
export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const reduce = useReducedMotion();
  const spring = useSpring(value, { stiffness: 140, damping: 24, mass: 0.6 });
  const text = useTransform(spring, (v) => nf.format(Math.round(v)));
  useEffect(() => {
    if (reduce) spring.jump(value);
    else spring.set(value);
  }, [value, reduce, spring]);
  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>;
}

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
          className="grid size-7 place-items-center rounded-lg"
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
      {/* Fixed slot so cards don't change height when a bar appears. */}
      <div className="flex min-h-5 items-center">{children}</div>
      <p className="min-h-4 truncate text-[12.5px] leading-4 text-foreground/50">{caption}</p>
    </section>
  );
}

/** Progress as a row of ticks (Panelo's close meter). Ticks fill one by one; a shimmer runs while active. */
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
  const exact = ratio * ticks;
  const filled = Math.floor(exact);
  const partial = exact - filled;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      className={cn("flex h-5 w-full items-stretch gap-[3px]", className)}
    >
      {Array.from({ length: ticks }, (_, i) => {
        const fill = i < filled ? 1 : i === filled ? partial : 0;
        return (
          <span key={i} className="relative flex-1 overflow-hidden rounded-[2px] bg-foreground/[0.08]">
            <span
              className="absolute inset-0 origin-bottom bg-tone-violet-solid transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: `scaleY(${fill})` }}
            />
            {running && i === filled ? (
              <span className="absolute inset-0 animate-pulse bg-tone-violet-solid/30 motion-reduce:animate-none" />
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

/**
 * A thin split bar. Every part stays mounted and only its width animates, so
 * a part going from 0 to something slides in instead of popping the others aside.
 */
export function SplitBar({ parts }: { parts: { value: number; color: string; label: string }[] }) {
  const reduce = useReducedMotion();
  const total = parts.reduce((n, p) => n + p.value, 0);
  const shown = parts.filter((p) => p.value > 0).length;
  const offsets = parts.map((_, i) => parts.slice(0, i).reduce((n, p) => n + p.value, 0));
  return (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-foreground/[0.07]" aria-hidden>
      {parts.map((p, i) => {
        const left = total ? (offsets[i] / total) * 100 : 0;
        const width = total ? (p.value / total) * 100 : 0;
        const isLast = left + width >= 99.999;
        return (
          <motion.span
            key={p.label}
            className="absolute inset-y-0"
            initial={false}
            animate={{ left: `${left}%`, width: `${width}%` }}
            transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE }}
          >
            {/* 3px gutter between parts, none after the last */}
            <span
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ right: shown > 1 && !isLast ? 3 : 0, background: p.color }}
            />
          </motion.span>
        );
      })}
    </div>
  );
}
