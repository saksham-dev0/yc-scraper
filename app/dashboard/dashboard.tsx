"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Buildings,
  ChevronDown,
  CircleAlert,
  Download,
  Gauge,
  Mail,
  Play,
  RotateCcw,
  Square,
  Target,
} from "@keyline-icons/react";

import { RecordsTable, type View } from "@/components/panelo-ui/blocks/tables/two";
import { cn } from "@/components/panelo-ui/lib/utils";

import {
  companyColumns,
  statusOf,
  toRecord,
  type CompanyRecord,
  type Row,
} from "../components/company-columns";
import { Button, Field, MultiSelect, SearchField, ThemeToggle, TriState, field } from "../components/controls";
import { BrandMark } from "../components/brand";
import { DonutChart } from "../components/donut-chart";
import { AnimatedNumber, SplitBar, StatCard, TickMeter, panel } from "../components/stats";
import { AnimatePresence, motion } from "motion/react";

const FALLBACK_INDUSTRIES = [
  "B2B",
  "Consumer",
  "Healthcare",
  "Fintech",
  "Industrials",
  "Real Estate and Construction",
  "Education",
  "Government",
];

const FALLBACK_BATCHES = [
  "Winter 2026",
  "Fall 2025",
  "Summer 2025",
  "Spring 2025",
  "Winter 2025",
  "Summer 2024",
  "Winter 2024",
];

const FALLBACK_REGIONS = ["United States of America", "Remote", "Europe"];
const FALLBACK_TAGS = ["SaaS", "B2B", "Artificial Intelligence", "AI", "Fintech"];

type Filters = {
  query: string;
  batch: string[];
  industry: string[];
  regions: string[];
  tags: string[];
  isHiring: boolean | undefined;
  top_company: boolean | undefined;
  nonprofit: boolean | undefined;
};

const EMPTY: Filters = {
  query: "",
  batch: [],
  industry: [],
  regions: [],
  tags: [],
  isHiring: undefined,
  top_company: undefined,
  nonprofit: undefined,
};

type FacetMap = {
  batch: string[];
  industry: string[];
  regions: string[];
  tags: string[];
};

function toCsv(rows: Row[]): string {
  const headers = [
    "name",
    "email",
    "email_source",
    "all_emails",
    "website",
    "batch",
    "industry",
    "location",
    "is_hiring",
    "tags",
    "one_liner",
    "yc_url",
    "error",
  ];
  const esc = (v: string | null | undefined) => {
    const s = (v ?? "").toString();
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [headers.join(",")];
  for (const r of rows) {
    lines.push(
      [
        esc(r.company.name),
        esc(r.email),
        esc(r.source),
        esc(r.allEmails.join("; ")),
        esc(r.company.website),
        esc(r.company.batch),
        esc(r.company.industry),
        esc(r.company.location),
        esc(r.company.isHiring ? "yes" : "no"),
        esc(r.company.tags.join("; ")),
        esc(r.company.one_liner),
        esc(`https://www.ycombinator.com/companies/${r.company.slug}`),
        esc(r.error),
      ].join(",")
    );
  }
  return lines.join("\n");
}

function downloadCsv(content: string, suffix: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `yc-scrape-${suffix}-${new Date().toISOString().replace(/[:.]/g, "-")}.csv`;
  a.click();
  // Revoking at once can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Which kind of page an email turned up on, from its source URL. */
function sourceKind(src: string | null): string {
  if (!src) return "Unknown";
  let path = "";
  try {
    path = new URL(src).pathname.toLowerCase();
  } catch {
    return "Other pages";
  }
  if (path === "/" || path === "") return "Homepage";
  if (/contact|reach|support|help/.test(path)) return "Contact page";
  if (/about|team|company|people|careers|jobs/.test(path)) return "About & team";
  if (/privacy|terms|legal|imprint|security/.test(path)) return "Legal pages";
  return "Other pages";
}

/** Counts by key, biggest first, the tail folded into "Other". */
function tally<T>(items: T[], key: (t: T) => string | null, top = 5) {
  const m = new Map<string, number>();
  for (const it of items) {
    const k = key(it);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  const sorted = [...m.entries()].sort((a, b) => b[1] - a[1]);
  const head = sorted.slice(0, top).map(([label, value]) => ({ label, value }));
  const rest = sorted.slice(top).reduce((n, [, v]) => n + v, 0);
  return rest ? [...head, { label: "Other", value: rest }] : head;
}

// Each page kind keeps one colour, whatever order they turn up in.
const SOURCE_COLORS: Record<string, string> = {
  Homepage: "var(--tone-violet-solid)",
  "Contact page": "var(--tone-blue-solid)",
  "About & team": "var(--tone-cyan-solid)",
  "Legal pages": "var(--tone-orange-solid)",
  "Other pages": "color-mix(in oklch, var(--foreground) 22%, var(--card))",
  Other: "color-mix(in oklch, var(--foreground) 22%, var(--card))",
};

const VIEWS: View[] = [
  { id: "all", label: "All companies" },
  { id: "found", label: "With email", filters: { status: ["found"] } },
  { id: "hiring", label: "Hiring", filters: { hiring: ["yes"] } },
  { id: "failed", label: "Needs attention", filters: { status: ["none", "error"] } },
];

const nf = new Intl.NumberFormat("en-US");
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

/** A finished run to show instead of an empty dashboard (the landing page's preview). */
export type DashboardPreview = {
  filters: Partial<Filters>;
  rows: Row[];
  total: number;
  progress: { done: number; total: number };
};

export function Dashboard({ preview }: { preview?: DashboardPreview } = {}) {
  const [filters, setFilters] = useState<Filters>(() => ({ ...EMPTY, ...preview?.filters }));
  const [rows, setRows] = useState<Row[]>(() => preview?.rows ?? []);
  const [total, setTotal] = useState<number | null>(() => preview?.total ?? null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(() => preview?.progress ?? null);
  const [running, setRunning] = useState(false);
  const [max, setMax] = useState(100);
  const [concurrency, setConcurrency] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [counting, setCounting] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [facets, setFacets] = useState<FacetMap>({
    batch: FALLBACK_BATCHES,
    industry: FALLBACK_INDUSTRIES,
    regions: FALLBACK_REGIONS,
    tags: FALLBACK_TAGS,
  });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // The preview shows a fixed sample run; it doesn't need the live filter options.
    if (preview) return;
    let cancelled = false;
    fetch("/api/facets")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: FacetMap | null) => {
        if (!cancelled && data) setFacets(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [preview]);

  const records = useMemo(() => rows.map(toRecord), [rows]);
  const columns = useMemo(() => companyColumns(records), [records]);

  const update = <K extends keyof Filters>(k: K, v: Filters[K]) =>
    setFilters((f) => ({ ...f, [k]: v }));

  const activeFilterCount =
    filters.batch.length +
    filters.industry.length +
    filters.regions.length +
    filters.tags.length +
    (filters.isHiring !== undefined ? 1 : 0) +
    (filters.top_company !== undefined ? 1 : 0) +
    (filters.nonprofit !== undefined ? 1 : 0) +
    (filters.query ? 1 : 0);

  async function doCount() {
    setCounting(true);
    setError(null);
    try {
      const res = await fetch("/api/count", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filters }),
      });
      const data = (await res.json()) as { total: number };
      setTotal(data.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCounting(false);
    }
  }

  async function doScrape() {
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    setRows([]);
    setSelected([]);
    setProgress(null);
    setError(null);

    const pending: Row[] = [];
    let flushQueued = false;
    let doneCount = 0;
    const flush = () => {
      flushQueued = false;
      if (!pending.length && doneCount === 0) return;
      const batch = pending.splice(0, pending.length);
      const delta = doneCount;
      doneCount = 0;
      if (batch.length) setRows((rs) => rs.concat(batch));
      if (delta) {
        setProgress((p) =>
          p ? { done: p.done + delta, total: p.total } : { done: delta, total: 0 }
        );
      }
    };
    const queueFlush = () => {
      if (flushQueued) return;
      flushQueued = true;
      if (typeof requestAnimationFrame !== "undefined") requestAnimationFrame(flush);
      else setTimeout(flush, 60);
    };

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filters, max, concurrency }),
        signal: controller.signal,
      });
      if (!res.body) throw new Error("no stream");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          let msg: unknown;
          try {
            msg = JSON.parse(line);
          } catch {
            continue;
          }
          const m = msg as
            | { type: "start"; total: number }
            | { type: "ping" }
            | Row
            | { type: "done" }
            | { type: "error"; message: string };
          if (m.type === "start") setProgress({ done: 0, total: m.total });
          else if (m.type === "ping") continue;
          else if (m.type === "row") {
            pending.push(m);
            doneCount++;
            queueFlush();
          } else if (m.type === "error") setError(m.message);
        }
      }
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : String(e));
    } finally {
      flush();
      setRunning(false);
      abortRef.current = null;
    }
  }

  const stop = () => abortRef.current?.abort();

  // Figures for the stat strip and charts.
  const withEmail = rows.filter((r) => r.email).length;
  const failed = rows.filter((r) => statusOf(r) === "error").length;
  const noEmail = rows.length - withEmail - failed;
  const done = progress?.done ?? 0;
  const planned = progress?.total ?? 0;
  const sources = useMemo(
    () => tally(rows.filter((r) => r.email), (r) => sourceKind(r.source), 6),
    [rows]
  );
  const industries = useMemo(() => tally(rows, (r) => r.company.industry, 5), [rows]);
  const batches = useMemo(() => {
    const m = new Map<string, { total: number; found: number }>();
    for (const r of rows) {
      const b = r.company.batch ?? "Unknown";
      const e = m.get(b) ?? { total: 0, found: 0 };
      e.total++;
      if (r.email) e.found++;
      m.set(b, e);
    }
    return [...m.entries()].sort((a, b) => b[1].total - a[1].total || a[0].localeCompare(b[0])).slice(0, 5);
  }, [rows]);

  const selectedRows = useMemo(() => {
    const ids = new Set(selected);
    return rows.filter((r) => ids.has(String(r.company.id)));
  }, [rows, selected]);

  const status = running
    ? { label: planned ? `Scraping ${done}/${planned}` : "Starting…", tone: "violet" }
    : rows.length
      ? { label: `Done · ${nf.format(rows.length)} scraped`, tone: "green" }
      : { label: "Idle", tone: "neutral" };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        {/* ------------------------------ Top bar ------------------------------ */}
        <header className="flex flex-wrap items-center gap-3 pb-1">
          <BrandMark withName={false} />
          <div className="min-w-0">
            <h1 className="text-[18px] leading-6 font-semibold tracking-[-0.015em]">YC Company Scraper</h1>
            <p className="text-[13px] leading-4 text-foreground/55">
              Filter YC companies, find emails on their sites, export CSV.
            </p>
          </div>
          <div className="ms-auto flex items-center gap-2">
            <span
              aria-live="polite"
              className="inline-flex h-8 items-center gap-2 rounded-full px-3 text-[12.5px] font-medium text-foreground/75 ring-1 ring-inset ring-foreground/[0.08]"
            >
              <span
                aria-hidden
                className={cn("size-[7px] rounded-full", running && "animate-pulse")}
                style={{
                  background:
                    status.tone === "neutral"
                      ? "color-mix(in oklch, var(--foreground) 35%, transparent)"
                      : `var(--tone-${status.tone}-solid)`,
                }}
              />
              <span className="tabular-nums">{status.label}</span>
            </span>
            <ThemeToggle />
          </div>
        </header>

        {/* ------------------------------ Filters ------------------------------ */}
        <section className={cn(panel, "p-4 sm:p-5")} aria-labelledby="filters-title">
          <div className="mb-4 flex items-center gap-2">
            <h2 id="filters-title" className="text-base leading-6 font-medium tracking-tight">
              Find companies
            </h2>
            {activeFilterCount > 0 ? (
              <>
                <span className="grid h-[20px] min-w-[20px] place-items-center rounded-[5px] bg-tone-blue-bg px-1.5 text-[12px] font-semibold text-tone-blue-fg tabular-nums">
                  {activeFilterCount}
                </span>
                <Button
                  variant="ghost"
                  className="ms-auto h-7 gap-1.5 px-2 text-[12.5px]"
                  onClick={() => {
                    setFilters(EMPTY);
                    setTotal(null);
                  }}
                >
                  <RotateCcw className="size-3.5" aria-hidden />
                  Clear all
                </Button>
              </>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Keyword" className="sm:col-span-2">
              <SearchField
                value={filters.query}
                onChange={(v) => update("query", v)}
                onEnter={doCount}
                placeholder="Search name, description…"
              />
            </Field>
            <MultiSelect label="Batch" options={facets.batch} value={filters.batch} onChange={(v) => update("batch", v)} searchable />
            <MultiSelect label="Industry" options={facets.industry} value={filters.industry} onChange={(v) => update("industry", v)} />
            <MultiSelect label="Region" options={facets.regions} value={filters.regions} onChange={(v) => update("regions", v)} searchable />
            <MultiSelect label="Tags" options={facets.tags} value={filters.tags} onChange={(v) => update("tags", v)} searchable />
            <TriState label="Hiring" value={filters.isHiring} onChange={(v) => update("isHiring", v)} />
            <TriState label="Top company" value={filters.top_company} onChange={(v) => update("top_company", v)} />
          </div>

          <div
            inert={!showAdvanced}
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
              showAdvanced ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-dashed border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <TriState label="Nonprofit" value={filters.nonprofit} onChange={(v) => update("nonprofit", v)} />
                <Field label="Max companies" hint={<span className="text-[11.5px] text-foreground/40">1–500</span>}>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={max}
                    onChange={(e) => setMax(Number(e.target.value))}
                    className={cn(field, "tabular-nums")}
                  />
                </Field>
                <Field label="Concurrency" hint={<span className="text-[11.5px] text-foreground/40">1–5</span>}>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={concurrency}
                    onChange={(e) => setConcurrency(Math.min(5, Math.max(1, Number(e.target.value))))}
                    className={cn(field, "tabular-nums")}
                  />
                </Field>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <Button
              variant="ghost"
              aria-expanded={showAdvanced}
              onClick={() => setShowAdvanced((s) => !s)}
              className="gap-1.5 px-2.5"
            >
              <ChevronDown
                className={cn("size-4 transition-transform duration-200", !showAdvanced && "-rotate-90")}
                aria-hidden
              />
              Advanced
              <span className="text-foreground/40 tabular-nums">
                · max {max}, ×{concurrency}
              </span>
            </Button>
            <div className="ms-auto flex flex-wrap items-center gap-2">
              {total !== null ? (
                <span className="me-1 text-[13px] text-foreground/60">
                  <span className="font-semibold text-foreground tabular-nums">{nf.format(total)}</span> matching
                </span>
              ) : null}
              <Button onClick={doCount} disabled={counting || running}>
                <Target className="size-4" aria-hidden />
                {counting ? "Counting…" : "Preview count"}
              </Button>
              {running ? (
                <Button onClick={stop} className="text-destructive ring-destructive/30 hover:bg-destructive/[0.06] hover:text-destructive">
                  <Square className="size-3.5" aria-hidden />
                  Stop
                </Button>
              ) : (
                <Button variant="primary" onClick={doScrape}>
                  <Play className="size-4" aria-hidden />
                  Start scrape
                </Button>
              )}
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg bg-destructive/[0.07] px-3 py-2.5 text-[13px] text-destructive ring-1 ring-inset ring-destructive/20"
            >
              <CircleAlert className="mt-px size-4 shrink-0" aria-hidden />
              <span className="min-w-0 break-words">{error}</span>
            </div>
          ) : null}
        </section>

        {/* ------------------------------ Stats ------------------------------ */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Buildings}
            tone="blue"
            label="Matching companies"
            value={total !== null ? <AnimatedNumber value={total} /> : "—"}
            caption={total !== null ? `Scraping up to ${nf.format(Math.min(max, total))} of them` : "Run Preview count to see how many match"}
          />
          <StatCard
            icon={Gauge}
            tone="violet"
            label="Scraped"
            value={
              <>
                <AnimatedNumber value={done} />
                <span className="text-[17px] font-medium text-foreground/35"> / {planned ? nf.format(planned) : "—"}</span>
              </>
            }
            caption={running ? `${pct(done, planned)}% · ${concurrency} at a time` : rows.length ? "Run finished" : "Not started"}
          >
            <TickMeter value={done} total={planned} running={running} />
          </StatCard>
          <StatCard
            icon={Mail}
            tone="green"
            label="Emails found"
            value={<AnimatedNumber value={withEmail} />}
            caption={rows.length ? `${pct(withEmail, rows.length)}% hit rate · ${nf.format(noEmail)} without` : "Hit rate shows as rows arrive"}
          >
            <SplitBar
              parts={[
                { label: "found", value: withEmail, color: "var(--tone-green-solid)" },
                { label: "none", value: noEmail, color: "color-mix(in oklch, var(--foreground) 22%, var(--card))" },
                { label: "failed", value: failed, color: "var(--tone-orange-solid)" },
              ]}
            />
          </StatCard>
          <StatCard
            icon={CircleAlert}
            tone="orange"
            label="Failed"
            value={<AnimatedNumber value={failed} />}
            caption={failed ? "Timeouts, missing or unreachable sites" : "No failures"}
          />
        </div>

        {/* ------------------------------ Charts ------------------------------ */}
        {/* Fixed heights: the cards keep their size as legends grow, so nothing below jumps mid-run. */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className={cn(panel, "p-5 lg:h-[300px]")}>
            <DonutChart
              title="Where emails were found"
              unit={withEmail === 1 ? "email" : "emails"}
              data={sources}
              colors={SOURCE_COLORS}
              empty="Pages that gave up an email will show here."
            />
          </div>
          <div className={cn(panel, "p-5 lg:h-[300px]")}>
            <DonutChart
              title="Industries scraped"
              unit={rows.length === 1 ? "company" : "companies"}
              data={industries}
              empty="The mix of industries in this run."
            />
          </div>
          <section className={cn(panel, "flex flex-col gap-4 p-5 lg:h-[300px]")} aria-labelledby="batches-title">
            <header className="flex items-baseline justify-between gap-3">
              <h2 id="batches-title" className="text-base leading-6 font-medium tracking-tight">
                Hit rate by batch
              </h2>
              {batches.length ? (
                <span className="text-[12px] text-foreground/45">Top {batches.length} by companies</span>
              ) : null}
            </header>
            {batches.length ? (
              <ul className="flex flex-col gap-3">
                <AnimatePresence initial={false}>
                  {batches.map(([b, v]) => (
                    <motion.li
                      key={b}
                      layout="position"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      transition={{ layout: { type: "spring", stiffness: 500, damping: 40 }, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="flex flex-col gap-1.5"
                    >
                      <div className="flex items-baseline justify-between gap-3 text-[13px]">
                        <span className="truncate text-foreground/85">{b}</span>
                        <span className="shrink-0 font-mono text-[12px] text-foreground/55 tabular-nums">
                          {v.found}/{v.total} · <span className="inline-block w-9 text-end font-medium text-foreground">{pct(v.found, v.total)}%</span>
                        </span>
                      </div>
                      <SplitBar
                        parts={[
                          { label: "found", value: v.found, color: "var(--tone-green-solid)" },
                          { label: "rest", value: v.total - v.found, color: "transparent" },
                        ]}
                      />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            ) : (
              <p className="flex flex-1 items-center justify-center text-center text-[13px] text-foreground/50">
                Each batch’s share of companies with an email.
              </p>
            )}
          </section>
        </div>

        {/* ------------------------------ Results ------------------------------ */}
        <div className={cn(panel, "overflow-hidden")}>
          <RecordsTable<CompanyRecord>
            title="Scraped companies"
            rows={records}
            columns={columns}
            views={VIEWS}
            pageSize={20}
            pageSizes={[20, 50, 100]}
            hideHeading
            exportName="yc-companies"
            onSelectionChange={setSelected}
            emptyState={
              <span className="flex flex-col items-center gap-1">
                <span className="font-medium text-foreground/70">No results yet</span>
                <span>Pick filters above and start a scrape.</span>
              </span>
            }
            actions={
              <div className="flex items-center gap-1.5">
                {selected.length ? (
                  <Button
                    className="h-8 px-3 text-[13px]"
                    disabled={!selectedRows.length}
                    onClick={() => downloadCsv(toCsv(selectedRows), "selected")}
                  >
                    <Download className="size-4" aria-hidden />
                    Selected ({selectedRows.length})
                  </Button>
                ) : null}
                <Button
                  variant="primary"
                  className="h-8 px-3 text-[13px]"
                  disabled={!rows.length}
                  onClick={() => downloadCsv(toCsv(rows), "all")}
                >
                  <Download className="size-4" aria-hidden />
                  Download CSV ({nf.format(rows.length)})
                </Button>
              </div>
            }
          />
        </div>
      </main>
    </div>
  );
}
