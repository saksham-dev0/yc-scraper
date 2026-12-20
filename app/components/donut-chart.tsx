"use client";

import { useEffect, useId, useRef, useState } from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/components/panelo-ui/lib/utils";

/* ---------------------------------------------------------------------------
   Donut chart for data that changes while you watch (a scrape streaming in).

   Why not the Panelo pie: its wedge math breaks at 100% (one slice) and on
   very small slices, and it re-sorts slices by size on every update, so they
   swap places mid-run. Here:
   - Segments are stroked arcs on one circle, so 0%, 4% and 100% all draw.
   - Segment order is fixed by first appearance ("Other" always last), so a
     segment only grows or shrinks, never jumps.
   - Each update tweens from what is on screen now to the new values with
     Motion, so a burst of updates stays one continuous movement.
   - Colours stay with their label for the whole run.
--------------------------------------------------------------------------- */

export type DonutDatum = { label: string; value: number };

const SIZE = 200;
const R = 78;
const STROKE = 22;
const C = 2 * Math.PI * R;
const GAP = 3.5; // px of track between segments
const PALETTE = [
  "var(--tone-violet-solid)",
  "var(--tone-blue-solid)",
  "var(--tone-cyan-solid)",
  "var(--tone-green-solid)",
  "var(--tone-orange-solid)",
  "var(--tone-yellow-solid)",
];
const OTHER = "color-mix(in oklch, var(--foreground) 22%, var(--card))";
const EASE = [0.22, 1, 0.36, 1] as const;

const nf = new Intl.NumberFormat("en-US");

export function DonutChart({
  title,
  data,
  unit,
  colors,
  empty,
  className,
}: {
  title: string;
  data: DonutDatum[];
  /** What the centre total counts, e.g. "emails". */
  unit: string;
  /** Fixed colours by label; anything not listed takes the next palette colour. */
  colors?: Record<string, string>;
  /** Shown before there is any data. */
  empty?: React.ReactNode;
  className?: string;
}) {
  const titleId = useId();
  const reduce = useReducedMotion();
  const [active, setActive] = useState<string | null>(null);

  const key = data.map((d) => `${d.label}:${d.value}`).join("|");

  // Stable order and colour per label for the life of the chart. Updated while
  // rendering when the data changes (React's pattern for state derived from props).
  const [reg, setReg] = useState(() => register(EMPTY_REGISTRY, data, colors, key));
  if (reg.key !== key) setReg(register(reg, data, colors, key));
  const sortedOrder = [...reg.order].sort((a, b) => Number(a === "Other") - Number(b === "Other"));
  const palette = reg.colors;
  const orderKey = reg.order.join("|");

  // What is drawn right now, tweened toward `data`.
  const [shown, setShown] = useState<Record<string, number>>({});
  const shownRef = useRef(shown);

  useEffect(() => {
    const target: Record<string, number> = {};
    for (const l of orderKey.split("|")) if (l) target[l] = 0;
    for (const d of data) target[d.label] = d.value;
    const from = { ...shownRef.current };
    const labels = Object.keys(target);
    const commit = (next: Record<string, number>) => {
      shownRef.current = next;
      setShown(next);
    };
    if (reduce) {
      commit(target);
      return;
    }
    const controls = animate(0, 1, {
      duration: 0.7,
      ease: EASE,
      onUpdate: (t) => {
        const next: Record<string, number> = {};
        for (const l of labels) next[l] = (from[l] ?? 0) + (target[l] - (from[l] ?? 0)) * t;
        commit(next);
      },
    });
    return () => controls.stop();
    // `key` stands for `data`'s contents, so a new array with the same values doesn't restart the tween.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, orderKey, reduce]);

  const total = sortedOrder.reduce((n, l) => n + (shown[l] ?? 0), 0);
  const targetTotal = data.reduce((n, d) => n + d.value, 0);
  const visible = sortedOrder.filter((l) => (shown[l] ?? 0) > 0.001);

  // Arc for each label: where it starts and how long it is, in px along the circle.
  const lengths = sortedOrder.map((l) => (total > 0 ? ((shown[l] ?? 0) / total) * C : 0));
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((n, x) => n + x, 0));
  const arcs = sortedOrder.map((label, i) => {
    const len = lengths[i];
    const gap = visible.length > 1 ? Math.min(GAP, len * 0.5) : 0;
    return { label, start: starts[i] + gap / 2, len: Math.max(0, len - gap), color: palette[label] };
  });

  const legend = [...data].sort((a, b) => b.value - a.value);
  const activeDatum = active ? data.find((d) => d.label === active) : null;

  return (
    <section aria-labelledby={titleId} className={cn("@container flex h-full flex-col gap-4", className)}>
      <header className="flex items-baseline justify-between gap-3">
        <h2 id={titleId} className="text-base leading-6 font-medium tracking-tight">
          {title}
        </h2>
        {targetTotal > 0 ? (
          <span className="text-[12px] text-foreground/45 tabular-nums">
            {nf.format(targetTotal)} {unit}
          </span>
        ) : null}
      </header>

      <div className="flex flex-1 flex-col items-center gap-5 @[380px]:flex-row @[380px]:items-center @[380px]:gap-6">
        <div className="relative size-[176px] shrink-0">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            role="img"
            aria-label={`${title}: ${legend.map((d) => `${d.label} ${pctOf(d.value, targetTotal)}%`).join(", ") || "no data yet"}`}
            className="size-full -rotate-90 overflow-visible"
            onPointerLeave={() => setActive(null)}
          >
            {/* track */}
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill="none"
              stroke="color-mix(in oklch, var(--foreground) 7%, transparent)"
              strokeWidth={STROKE}
            />
            {arcs.map((a) =>
              a.len > 0.01 ? (
                <circle
                  key={a.label}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={R}
                  fill="none"
                  stroke={a.color}
                  strokeWidth={active === a.label ? STROKE + 6 : STROKE}
                  strokeDasharray={`${a.len} ${C}`}
                  strokeDashoffset={-a.start}
                  onPointerEnter={() => setActive(a.label)}
                  className="cursor-default transition-[stroke-width,opacity] duration-200 ease-out"
                  style={{ opacity: active === null || active === a.label ? 1 : 0.35 }}
                />
              ) : null
            )}
          </svg>

          {/* centre readout: the total, or the hovered segment */}
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={activeDatum ? activeDatum.label : "total"}
                initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
                transition={{ duration: 0.18, ease: EASE }}
                className="flex max-w-[110px] flex-col items-center"
              >
                <span className="text-[26px] leading-8 font-semibold tracking-[-0.02em] tabular-nums">
                  {activeDatum ? `${pctOf(activeDatum.value, targetTotal)}%` : nf.format(Math.round(total))}
                </span>
                <span className="truncate text-[11.5px] leading-4 text-foreground/50">
                  {activeDatum ? activeDatum.label : unit}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="w-full min-w-0 flex-1">
          {legend.length === 0 ? (
            <p className="text-center text-[13px] leading-5 text-foreground/50 @[380px]:text-start">{empty}</p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              <AnimatePresence initial={false}>
                {legend.map((d) => (
                  <motion.li
                    key={d.label}
                    layout="position"
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ layout: { type: "spring", stiffness: 500, damping: 40 }, duration: 0.25, ease: EASE }}
                  >
                    <button
                      type="button"
                      onPointerEnter={() => setActive(d.label)}
                      onPointerLeave={() => setActive(null)}
                      onFocus={() => setActive(d.label)}
                      onBlur={() => setActive(null)}
                      className={cn(
                        "flex h-8 w-full cursor-default items-center gap-2.5 rounded-lg px-2 text-[13px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active === d.label ? "bg-foreground/[0.05]" : "hover:bg-foreground/[0.035]"
                      )}
                    >
                      <span
                        aria-hidden
                        className="size-2.5 shrink-0 rounded-[3px]"
                        style={{ background: palette[d.label] }}
                      />
                      <span className="min-w-0 flex-1 truncate text-start text-foreground/80">{d.label}</span>
                      <span className="shrink-0 text-[12px] text-foreground/45 tabular-nums">{nf.format(d.value)}</span>
                      <span className="w-9 shrink-0 text-end font-mono text-[12px] font-medium tabular-nums">
                        {pctOf(d.value, targetTotal)}%
                      </span>
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

type Registry = { key: string; order: string[]; colors: Record<string, string> };
const EMPTY_REGISTRY: Registry = { key: "", order: [], colors: {} };

/** Adds labels seen for the first time to the end of the order, each with its colour. */
function register(prev: Registry, data: DonutDatum[], fixed: Record<string, string> | undefined, key: string): Registry {
  const order = [...prev.order];
  const colors = { ...prev.colors };
  for (const d of data) {
    if (colors[d.label]) continue;
    const taken = order.filter((l) => !fixed?.[l] && l !== "Other").length;
    colors[d.label] = fixed?.[d.label] ?? (d.label === "Other" ? OTHER : PALETTE[taken % PALETTE.length]);
    order.push(d.label);
  }
  return { key, order, colors };
}

function pctOf(v: number, total: number) {
  return total ? Math.round((v / total) * 100) : 0;
}
