import { Buildings, CircleDot, Globe, Hash, Mail, MapPin, Sparkle, Users } from "@keyline-icons/react";

import { cn } from "@/components/panelo-ui/lib/utils";
import { Logo, Pill, tone, type Column, type Tone } from "@/components/panelo-ui/blocks/tables/two";

export type Row = {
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

/** A scraped row as the records table wants it: with a string id. */
export type CompanyRecord = Row & { id: string };

export const toRecord = (r: Row): CompanyRecord => ({ ...r, id: String(r.company.id) });

export function safeHost(u: string | null | undefined): string {
  if (!u) return "";
  try {
    const full = /^https?:\/\//i.test(u) ? u : `http://${u}`;
    return new URL(full).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
}

const TONES: Tone[] = ["violet", "blue", "cyan", "green", "orange", "yellow", "pink"];
/** A stable tone per name, so a company keeps its colour across runs. */
export function toneFor(name: string): Tone {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return TONES[Math.abs(h) % TONES.length];
}

const SEASONS = ["winter", "spring", "summer", "fall"];
/** "Summer 2025" → 20252, so batches sort by time, not alphabet. */
function batchOrder(b: string | null): number | null {
  if (!b) return null;
  const m = b.match(/(\w+)\s+(\d{4})/);
  if (!m) return null;
  return Number(m[2]) * 10 + Math.max(0, SEASONS.indexOf(m[1].toLowerCase()));
}

export type Status = "found" | "none" | "error";
export const statusOf = (r: Row): Status => (r.email ? "found" : r.error ? "error" : "none");
const STATUS: Record<Status, { label: string; tone: Tone }> = {
  found: { label: "Email found", tone: "green" },
  none: { label: "No email", tone: "neutral" },
  error: { label: "Failed", tone: "orange" },
};

const dash = <span className="text-foreground/35">—</span>;

/** Distinct values in rows, most common first: filter options that match what was scraped. */
function optionsFrom(rows: CompanyRecord[], get: (r: CompanyRecord) => string | null) {
  const counts = new Map<string, number>();
  for (const r of rows) {
    const v = get(r);
    if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([v]) => ({ id: v, label: v }));
}

export function companyColumns(rows: CompanyRecord[]): Column<CompanyRecord>[] {
  return [
    {
      id: "company",
      header: "Company",
      icon: Buildings,
      width: 230,
      cell: (r) => (
        <a
          href={`https://www.ycombinator.com/companies/${r.company.slug}`}
          target="_blank"
          rel="noreferrer"
          title={r.company.one_liner ?? r.company.name}
          onClick={(e) => e.stopPropagation()}
          className="flex min-w-0 items-center gap-[11px] hover:underline hover:decoration-foreground/30 hover:underline-offset-4"
        >
          <Logo name={r.company.name} tone={toneFor(r.company.name)} />
          <span className="truncate font-medium text-foreground/85">{r.company.name}</span>
        </a>
      ),
      sortValue: (r) => r.company.name.toLowerCase(),
      text: (r) => r.company.name,
    },
    {
      id: "email",
      header: "Email",
      icon: Mail,
      width: 240,
      cell: (r) =>
        r.email ? (
          <a
            href={`mailto:${r.email}`}
            title={r.allEmails.length > 1 ? `Also found: ${r.allEmails.filter((e) => e !== r.email).join(", ")}` : r.email}
            className="flex min-w-0 items-center gap-2 font-medium text-foreground/80 hover:text-foreground"
          >
            <span className="truncate">{r.email}</span>
            {r.allEmails.length > 1 ? (
              <span className="shrink-0 rounded-[4px] bg-foreground/[0.06] px-1 text-[11.5px] font-semibold text-foreground/55 tabular-nums">
                +{r.allEmails.length - 1}
              </span>
            ) : null}
          </a>
        ) : (
          dash
        ),
      sortValue: (r) => r.email,
      text: (r) => r.email ?? "",
    },
    {
      id: "website",
      header: "Website",
      icon: Globe,
      width: 170,
      cell: (r) =>
        r.company.website ? (
          <a
            href={r.company.website}
            target="_blank"
            rel="noreferrer"
            className="truncate text-foreground/60 hover:text-foreground hover:underline hover:underline-offset-4"
          >
            {safeHost(r.company.website)}
          </a>
        ) : (
          dash
        ),
      sortValue: (r) => safeHost(r.company.website) || null,
    },
    {
      id: "batch",
      header: "Batch",
      icon: Hash,
      width: 140,
      cell: (r) => <span className="truncate text-foreground/70">{r.company.batch ?? "—"}</span>,
      sortValue: (r) => batchOrder(r.company.batch),
      filter: { options: optionsFrom(rows, (r) => r.company.batch), value: (r) => r.company.batch ?? "" },
      text: (r) => r.company.batch ?? "",
    },
    {
      id: "industry",
      header: "Industry",
      icon: Sparkle,
      width: 160,
      cell: (r) => <span className="truncate text-foreground/70">{r.company.industry ?? "—"}</span>,
      sortValue: (r) => r.company.industry,
      filter: { options: optionsFrom(rows, (r) => r.company.industry), value: (r) => r.company.industry ?? "" },
      text: (r) => r.company.industry ?? "",
    },
    {
      id: "location",
      header: "Location",
      icon: MapPin,
      width: 170,
      cell: (r) => <span className="truncate text-foreground/60">{r.company.location || "—"}</span>,
      sortValue: (r) => r.company.location || null,
      text: (r) => r.company.location ?? "",
    },
    {
      id: "hiring",
      header: "Hiring",
      icon: Users,
      width: 116,
      cell: (r) => (
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="size-[7px] rounded-full"
            style={{ background: r.company.isHiring ? tone("green") : tone("neutral"), opacity: r.company.isHiring ? 1 : 0.5 }}
          />
          <span className={cn("font-medium", r.company.isHiring ? "text-foreground/80" : "text-foreground/45")}>
            {r.company.isHiring ? "Yes" : "No"}
          </span>
        </span>
      ),
      sortValue: (r) => (r.company.isHiring ? 0 : 1),
      filter: {
        options: [
          { id: "yes", label: "Hiring", render: <span className="size-[7px] rounded-full" style={{ background: tone("green") }} /> },
          { id: "no", label: "Not hiring", render: <span className="size-[7px] rounded-full" style={{ background: tone("neutral") }} /> },
        ],
        value: (r) => (r.company.isHiring ? "yes" : "no"),
      },
      text: (r) => (r.company.isHiring ? "Hiring" : "Not hiring"),
    },
    {
      id: "status",
      header: "Status",
      icon: CircleDot,
      width: 150,
      cell: (r) => {
        const s = STATUS[statusOf(r)];
        return (
          <span title={r.error ?? undefined} className="min-w-0">
            <Pill tone={s.tone} className="h-6 px-2.5 text-[13px]">
              {s.label}
            </Pill>
          </span>
        );
      },
      sortValue: (r) => ["found", "none", "error"].indexOf(statusOf(r)),
      filter: {
        options: (Object.keys(STATUS) as Status[]).map((id) => ({
          id,
          label: STATUS[id].label,
          render: (
            <span
              className="size-2.5 rounded-[3px]"
              style={{ background: `color-mix(in oklch, ${tone(STATUS[id].tone)} 45%, var(--card))` }}
            />
          ),
        })),
        value: (r) => statusOf(r),
      },
      text: (r) => (r.error ? `${STATUS[statusOf(r)].label}: ${r.error}` : STATUS[statusOf(r)].label),
    },
  ];
}
