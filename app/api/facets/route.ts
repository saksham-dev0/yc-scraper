import { ALGOLIA_APP, ALGOLIA_KEY, INDEX } from "../../lib/yc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sortBatches(values: string[]): string[] {
  const order: Record<string, number> = {
    Winter: 0,
    Spring: 1,
    Summer: 2,
    Fall: 3,
  };
  return [...values].sort((a, b) => {
    const [sa, ya] = a.split(" ");
    const [sb, yb] = b.split(" ");
    const yA = parseInt(yb ?? "0", 10);
    const yB = parseInt(ya ?? "0", 10);
    if (yA !== yB) return yA - yB;
    return (order[sb] ?? 99) - (order[sa] ?? 99);
  });
}

export async function GET() {
  if (!ALGOLIA_KEY) {
    return Response.json(
      { error: "ALGOLIA_API_KEY is not set. Add it to .env.local and restart the server." },
      { status: 500 }
    );
  }
  const res = await fetch(
    `https://${ALGOLIA_APP.toLowerCase()}-dsn.algolia.net/1/indexes/${INDEX}/query`,
    {
      method: "POST",
      headers: {
        "X-Algolia-Application-Id": ALGOLIA_APP,
        "X-Algolia-API-Key": ALGOLIA_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: "",
        hitsPerPage: 0,
        facets: ["batch", "industry", "regions", "tags"],
        maxValuesPerFacet: 200,
      }),
    }
  );
  if (!res.ok) return Response.json({ error: `algolia ${res.status}` }, { status: 500 });
  const data = (await res.json()) as {
    facets?: Record<string, Record<string, number>>;
  };
  const f = data.facets ?? {};
  const keys = (name: string) => Object.keys(f[name] ?? {});
  const tagsSorted = Object.entries(f["tags"] ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);
  return Response.json({
    batch: sortBatches(keys("batch")),
    industry: keys("industry").sort(),
    regions: keys("regions").sort(),
    tags: tagsSorted.slice(0, 80),
  });
}
