"use client";

import { useEffect, useMemo, useRef, useState } from "react";

function safeHost(u: string | null | undefined): string {
  if (!u) return "";
  try {
    const full = /^https?:\/\//i.test(u) ? u : `http://${u}`;
    return new URL(full).hostname;
  } catch {
    return u;
  }
}

type Row = {
  type: "row";
  i: number;
  company: {
    id: number;
    name: string;
    slug: string;
    website: string | null;
    batch: string | null;
    industry: string | null;
    location: string | null;
    one_liner: string | null;
    isHiring: boolean;
    tags: string[];
  };
  email: string | null;
  source: string | null;
  allEmails: string[];
  error: string | null;
};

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

function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Any",
  searchable = false,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  searchable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = (v: string) =>
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  const filtered = q
    ? options.filter((o) => o.toLowerCase().includes(q.toLowerCase()))
    : options;

  const summary =
    value.length === 0
      ? placeholder
      : value.length === 1
        ? value[0]
        : `${value.length} selected`;

  return (
    <div className="flex flex-col gap-1" ref={ref}>
      <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
        {label}
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded-md border border-zinc-300 bg-white px-3 py-2 text-left text-sm hover:border-zinc-400 focus:border-black focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-500 dark:focus:border-white"
        >
          <span
            className={
              value.length === 0
                ? "text-zinc-400 dark:text-zinc-500"
                : "text-zinc-900 dark:text-zinc-100"
            }
          >
            {summary}
          </span>
          <svg
            className="h-4 w-4 text-zinc-500"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.24 4.38a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>
        {open && (
          <div className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-md border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
            {searchable && (
              <div className="sticky top-0 border-b border-zinc-200 bg-white p-1.5 dark:border-zinc-700 dark:bg-zinc-900">
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search..."
                  className="w-full rounded border border-zinc-200 bg-white px-2 py-1 text-sm outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-white"
                />
              </div>
            )}
            {value.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="block w-full border-b border-zinc-100 px-3 py-1.5 text-left text-xs text-zinc-500 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
              >
                Clear selection
              </button>
            )}
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-zinc-500">No matches</div>
            ) : (
              filtered.map((o) => {
                const on = value.includes(o);
                return (
                  <label
                    key={o}
                    className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggle(o)}
                      className="h-4 w-4 rounded border-zinc-300"
                    />
                    <span>{o}</span>
                  </label>
                );
              })
            )}
          </div>
        )}
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {value.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {v}
              <button
                type="button"
                onClick={() => toggle(v)}
                className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                aria-label={`Remove ${v}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function BoolSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | undefined;
  onChange: (v: boolean | undefined) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
        {label}
      </label>
      <select
        value={value === undefined ? "any" : value ? "yes" : "no"}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v === "any" ? undefined : v === "yes");
        }}
        className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:border-zinc-400 focus:border-black focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-500 dark:focus:border-white"
      >
        <option value="any">Any</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </select>
    </div>
  );
}

type FacetMap = {
  batch: string[];
  industry: string[];
  regions: string[];
  tags: string[];
};

export default function Page() {
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [max, setMax] = useState(100);
  const [concurrency, setConcurrency] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [counting, setCounting] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [facets, setFacets] = useState<FacetMap>({
    batch: FALLBACK_BATCHES,
    industry: FALLBACK_INDUSTRIES,
    regions: FALLBACK_REGIONS,
    tags: FALLBACK_TAGS,
  });
  const [resultQuery, setResultQuery] = useState("");
  const [emailFilter, setEmailFilter] = useState<"all" | "with" | "without">("all");
  const [hiringFilter, setHiringFilter] = useState<"all" | "yes" | "no">("all");

  useEffect(() => {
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
  }, []);

  const filteredRows = useMemo(() => {
    const q = resultQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (emailFilter === "with" && !r.email) return false;
      if (emailFilter === "without" && r.email) return false;
      if (hiringFilter === "yes" && !r.company.isHiring) return false;
      if (hiringFilter === "no" && r.company.isHiring) return false;
      if (!q) return true;
      const hay = [
        r.company.name,
        r.email ?? "",
        r.company.website ?? "",
        r.company.batch ?? "",
        r.company.industry ?? "",
        r.company.location ?? "",
        r.company.one_liner ?? "",
        r.company.tags.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, resultQuery, emailFilter, hiringFilter]);

  const csvAll = useMemo(() => (rows.length ? toCsv(rows) : ""), [rows]);
  const csvFiltered = useMemo(
    () => (filteredRows.length ? toCsv(filteredRows) : ""),
    [filteredRows]
  );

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
    setRunning(true);
    setRows([]);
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
      if (typeof requestAnimationFrame !== "undefined")
        requestAnimationFrame(flush);
      else setTimeout(flush, 60);
    };

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filters, max, concurrency }),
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
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      flush();
      setRunning(false);
    }
  }

  function downloadCsv(content: string, suffix: string) {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `yc-scrape-${suffix}-${new Date().toISOString().replace(/[:.]/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const withEmail = rows.filter((r) => r.email).length;
  const filteredWithEmail = filteredRows.filter((r) => r.email).length;

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-black dark:text-zinc-100">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">YC Company Scraper</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Filter YC companies, find emails on their sites, export CSV.
          </p>
        </header>

        <section className="mb-6 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1 lg:col-span-2">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Keyword
              </label>
              <input
                value={filters.query}
                onChange={(e) => update("query", e.target.value)}
                placeholder="Search name, description..."
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:border-zinc-400 focus:border-black focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-500 dark:focus:border-white"
              />
            </div>
            <MultiSelect
              label="Batch"
              options={facets.batch}
              value={filters.batch}
              onChange={(v) => update("batch", v)}
              searchable
            />
            <MultiSelect
              label="Industry"
              options={facets.industry}
              value={filters.industry}
              onChange={(v) => update("industry", v)}
            />
            <MultiSelect
              label="Region"
              options={facets.regions}
              value={filters.regions}
              onChange={(v) => update("regions", v)}
              searchable
            />
            <MultiSelect
              label="Tags"
              options={facets.tags}
              value={filters.tags}
              onChange={(v) => update("tags", v)}
              searchable
            />
            <BoolSelect
              label="Hiring"
              value={filters.isHiring}
              onChange={(v) => update("isHiring", v)}
            />
            <BoolSelect
              label="Top company"
              value={filters.top_company}
              onChange={(v) => update("top_company", v)}
            />
          </div>

          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
            >
              {showAdvanced ? "− Hide" : "+ Advanced"} options
            </button>
          </div>

          {showAdvanced && (
            <div className="mt-3 grid grid-cols-2 gap-4 border-t border-zinc-200 pt-4 md:grid-cols-4 dark:border-zinc-800">
              <BoolSelect
                label="Nonprofit"
                value={filters.nonprofit}
                onChange={(v) => update("nonprofit", v)}
              />
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Max companies
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={max}
                  onChange={(e) => setMax(Number(e.target.value))}
                  className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-black focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-white"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Concurrency
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={concurrency}
                  onChange={(e) =>
                    setConcurrency(Math.min(5, Math.max(1, Number(e.target.value))))
                  }
                  className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-black focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-white"
                />
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <button
              onClick={doCount}
              disabled={counting || running}
              className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
            >
              {counting ? "Counting..." : "Preview count"}
            </button>
            <button
              onClick={doScrape}
              disabled={running}
              className="rounded-md bg-black px-4 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            >
              {running ? "Scraping..." : "Start scrape"}
            </button>
            {activeFilterCount > 0 && (
              <button
                onClick={() => {
                  setFilters(EMPTY);
                  setTotal(null);
                }}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              >
                Clear all ({activeFilterCount})
              </button>
            )}
            <div className="ml-auto flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
              {total !== null && (
                <span>{total.toLocaleString()} matching</span>
              )}
              {progress && (
                <span>
                  {progress.done}/{progress.total} · {withEmail} with email
                </span>
              )}
            </div>
          </div>
          {error && (
            <div className="mt-3 rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
              {error}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-3 dark:border-zinc-800">
            <div className="text-sm font-medium">
              Results{" "}
              <span className="font-normal text-zinc-500">
                ({filteredRows.length}
                {filteredRows.length !== rows.length && ` of ${rows.length}`} ·{" "}
                {filteredWithEmail} with email)
              </span>
            </div>
            <input
              value={resultQuery}
              onChange={(e) => setResultQuery(e.target.value)}
              placeholder="Filter by name, email, tag..."
              className="w-56 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm focus:border-black focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-white"
            />
            <select
              value={emailFilter}
              onChange={(e) =>
                setEmailFilter(e.target.value as "all" | "with" | "without")
              }
              className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="all">All emails</option>
              <option value="with">With email</option>
              <option value="without">No email</option>
            </select>
            <select
              value={hiringFilter}
              onChange={(e) =>
                setHiringFilter(e.target.value as "all" | "yes" | "no")
              }
              className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="all">Any hiring</option>
              <option value="yes">Hiring</option>
              <option value="no">Not hiring</option>
            </select>
            {(resultQuery || emailFilter !== "all" || hiringFilter !== "all") && (
              <button
                onClick={() => {
                  setResultQuery("");
                  setEmailFilter("all");
                  setHiringFilter("all");
                }}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              >
                Clear
              </button>
            )}
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => downloadCsv(csvAll, "all")}
                disabled={!rows.length}
                className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
              >
                Download all ({rows.length})
              </button>
              <button
                onClick={() => downloadCsv(csvFiltered, "filtered")}
                disabled={
                  !filteredRows.length || filteredRows.length === rows.length
                }
                className="rounded-md bg-black px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
              >
                Download filtered ({filteredRows.length})
              </button>
            </div>
          </div>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-zinc-100 text-xs uppercase tracking-wide text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-3 py-2 text-left">Company</th>
                  <th className="px-3 py-2 text-left">Email</th>
                  <th className="px-3 py-2 text-left">Website</th>
                  <th className="px-3 py-2 text-left">Batch</th>
                  <th className="px-3 py-2 text-left">Industry</th>
                  <th className="px-3 py-2 text-left">Location</th>
                  <th className="px-3 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((r) => (
                  <tr
                    key={r.company.id}
                    className="border-t border-zinc-100 dark:border-zinc-900"
                  >
                    <td className="px-3 py-2">
                      <div className="font-medium">{r.company.name}</div>
                      <div className="text-xs text-zinc-500">
                        {r.company.one_liner}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      {r.email ? (
                        <a
                          className="text-blue-600 hover:underline dark:text-blue-400"
                          href={`mailto:${r.email}`}
                        >
                          {r.email}
                        </a>
                      ) : (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {r.company.website ? (
                        <a
                          href={r.company.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline dark:text-blue-400"
                        >
                          {safeHost(r.company.website)}
                        </a>
                      ) : (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                      {r.company.batch ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                      {r.company.industry ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                      {r.company.location ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {r.error ? (
                        <span className="text-amber-600 dark:text-amber-400">
                          {r.error}
                        </span>
                      ) : r.email ? (
                        <span className="text-green-600 dark:text-green-400">ok</span>
                      ) : (
                        <span className="text-zinc-500">no email</span>
                      )}
                    </td>
                  </tr>
                ))}
                {!filteredRows.length && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-3 py-10 text-center text-sm text-zinc-500"
                    >
                      {rows.length
                        ? "No matches for current filter."
                        : "No results yet. Pick filters and start scrape."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
