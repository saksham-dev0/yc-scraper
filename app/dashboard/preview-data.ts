import type { Row } from "../components/company-columns";
import type { DashboardPreview } from "./dashboard";

/* A finished sample run for /dashboard/preview (shown on the landing page).
   Every company and address is made up: .example domains, generated names. */

const FIRST = ["North", "Lumen", "Kestrel", "Halcyon", "Bright", "Orbit", "Fern", "Quarry", "Juniper", "Atlas", "Blue", "Cobalt", "Corvid", "Meridian", "Tide", "Pebble", "Sun", "Harbor", "Lark", "Mosaic", "Drift", "Beacon", "Cinder", "Way", "Salt"];
const LAST = ["wind", " Health", " Labs", "", "water", " AI", "hill", " Systems", "", " Robotics", "fin", " Pay", "", " Bio", "well", " Data", "dial", " Cloud", "spur", " HQ"];
const BATCHES = ["Summer 2025", "Winter 2025", "Fall 2024"];
const INDUSTRIES = ["B2B", "B2B", "B2B", "Fintech", "Healthcare"];
const PLACES = ["San Francisco, CA, USA", "New York, NY, USA", "Remote", "London, UK", "Austin, TX, USA", "Bengaluru, KA, India", "Toronto, ON, Canada"];
const LINES = [
  "Developer tools for data teams",
  "Clinical notes that write themselves",
  "Payments infrastructure for marketplaces",
  "Sleep tracking for shift workers",
  "Water quality sensors for cities",
  "Satellite data for insurers",
  "Bookkeeping for small agencies",
  "Fleet maintenance scheduling",
];
const PATHS = ["/", "/", "/", "/contact", "/contact", "/about", "/team", "/privacy", "/blog/launch"];
const LOCAL = ["founders", "hello", "team", "contact", "hi", "press"];

/** Small seeded generator so the server and the browser build the same rows. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
}

function makeRows(count: number): Row[] {
  const rand = seeded(42);
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];
  const used = new Set<string>();
  const rows: Row[] = [];
  for (let i = 0; rows.length < count; i++) {
    const name = `${pick(FIRST)}${pick(LAST)}`.trim();
    if (used.has(name)) continue;
    used.add(name);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const domain = `${slug.replace(/-/g, "")}.example`;
    const roll = rand();
    const status = roll < 0.66 ? "found" : roll < 0.9 ? "none" : "error";
    const emails =
      status === "found"
        ? Array.from({ length: 1 + Math.floor(rand() * 3) }, () => `${pick(LOCAL)}@${domain}`).filter((e, k, a) => a.indexOf(e) === k)
        : [];
    rows.push({
      type: "row",
      i: rows.length,
      company: {
        id: 900000 + rows.length,
        name,
        slug,
        website: `https://${domain}`,
        batch: pick(BATCHES),
        industry: pick(INDUSTRIES),
        location: pick(PLACES),
        one_liner: pick(LINES),
        isHiring: rand() < 0.45,
        tags: [],
      },
      email: emails[0] ?? null,
      source: emails[0] ? `https://${domain}${pick(PATHS)}` : null,
      allEmails: emails,
      error: status === "error" ? (rand() < 0.6 ? "timed out" : "site unreachable") : null,
    });
  }
  return rows;
}

export const PREVIEW: DashboardPreview = {
  filters: { batch: BATCHES, industry: ["B2B", "Fintech", "Healthcare"] },
  rows: makeRows(100),
  total: 214,
  progress: { done: 100, total: 100 },
};
