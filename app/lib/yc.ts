// Server-only config, read from .env.local (no NEXT_PUBLIC_ prefix, so never sent to the browser).
export const ALGOLIA_APP = process.env.ALGOLIA_APP_ID || "45BWZJ1SGC";
export const ALGOLIA_KEY = process.env.ALGOLIA_API_KEY ?? "";
export const INDEX = "YCCompany_production";

// Checked at request time rather than import time so `next build` works without the key.
export function assertAlgoliaKey(): void {
  if (!ALGOLIA_KEY) {
    throw new Error(
      "ALGOLIA_API_KEY is not set. Add it to .env.local and restart the server."
    );
  }
}

export type YcHit = {
  id: number;
  name: string;
  slug: string;
  website: string | null;
  all_locations: string | null;
  one_liner: string | null;
  industry: string | null;
  batch: string | null;
  tags: string[];
  team_size: number | null;
  isHiring: boolean;
  top_company: boolean;
  regions: string[];
};

export type Filters = {
  query?: string;
  batch?: string[];
  industry?: string[];
  regions?: string[];
  tags?: string[];
  isHiring?: boolean;
  nonprofit?: boolean;
  top_company?: boolean;
};

function buildFacetFilters(f: Filters): string[][] {
  const groups: string[][] = [];
  const addOr = (field: string, vals?: string[]) => {
    if (vals && vals.length) groups.push(vals.map((v) => `${field}:${v}`));
  };
  addOr("batch", f.batch);
  addOr("industry", f.industry);
  addOr("regions", f.regions);
  addOr("tags", f.tags);
  if (f.isHiring !== undefined) groups.push([`isHiring:${f.isHiring}`]);
  if (f.nonprofit !== undefined) groups.push([`nonprofit:${f.nonprofit}`]);
  if (f.top_company !== undefined) groups.push([`top_company:${f.top_company}`]);
  return groups;
}

export async function searchYc(
  f: Filters,
  page = 0,
  hitsPerPage = 100
): Promise<{ hits: YcHit[]; nbPages: number; nbHits: number }> {
  const body = {
    query: f.query ?? "",
    page,
    hitsPerPage,
    facetFilters: buildFacetFilters(f),
  };
  assertAlgoliaKey();
  const res = await fetch(
    `https://${ALGOLIA_APP.toLowerCase()}-dsn.algolia.net/1/indexes/${INDEX}/query`,
    {
      method: "POST",
      headers: {
        "X-Algolia-Application-Id": ALGOLIA_APP,
        "X-Algolia-API-Key": ALGOLIA_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) throw new Error(`Algolia ${res.status}`);
  const data = (await res.json()) as {
    hits: YcHit[];
    nbPages: number;
    nbHits: number;
  };
  return data;
}

export async function fetchAllMatching(f: Filters, max = 500): Promise<YcHit[]> {
  const all: YcHit[] = [];
  const first = await searchYc(f, 0, 100);
  all.push(...first.hits);
  const pages = Math.min(first.nbPages, Math.ceil(max / 100));
  for (let p = 1; p < pages && all.length < max; p++) {
    const next = await searchYc(f, p, 100);
    all.push(...next.hits);
  }
  return all.slice(0, max);
}
