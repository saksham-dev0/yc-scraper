import type { NextRequest } from "next/server";
import { searchYc, type Filters } from "../../lib/yc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { filters: Filters };
  const r = await searchYc(body.filters, 0, 0);
  return Response.json({ total: r.nbHits });
}
