import type { NextRequest } from "next/server";
import { fetchAllMatching, type Filters } from "../../lib/yc";
import { findEmailForWebsite } from "../../lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { filters: Filters; concurrency?: number; max?: number };
  const concurrency = Math.min(Math.max(body.concurrency ?? 5, 1), 5);
  const max = Math.min(Math.max(body.max ?? 200, 1), 500);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (obj: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
        } catch {
          closed = true;
        }
      };
      const keepalive = setInterval(() => send({ type: "ping" }), 5_000);

      try {
        const hits = await fetchAllMatching(body.filters, max);
        send({ type: "start", total: hits.length });

        let idx = 0;
        const workers = Array.from({ length: concurrency }, async () => {
          while (true) {
            const i = idx++;
            if (i >= hits.length) break;
            const h = hits[i];
            let email: string | null = null;
            let source: string | null = null;
            let allEmails: string[] = [];
            let error: string | null = null;
            if (h.website) {
              try {
                const r = await findEmailForWebsite(h.website);
                email = r.email;
                source = r.source;
                allEmails = r.allEmails;
                if (!email && r.skipped) error = "timed out";
              } catch (e) {
                error = e instanceof Error ? e.message : String(e);
              }
            } else {
              error = "no website";
            }
            send({
              type: "row",
              i,
              company: {
                id: h.id,
                name: h.name,
                slug: h.slug,
                website: h.website,
                batch: h.batch,
                industry: h.industry,
                location: h.all_locations,
                one_liner: h.one_liner,
                isHiring: h.isHiring,
                tags: h.tags,
              },
              email,
              source,
              allEmails,
              error,
            });
          }
        });
        await Promise.all(workers);
        send({ type: "done" });
      } catch (e) {
        send({ type: "error", message: e instanceof Error ? e.message : String(e) });
      } finally {
        clearInterval(keepalive);
        closed = true;
        try {
          controller.close();
        } catch {
          // ignore
        }
      }
    },
    cancel() {
      // client disconnected — nothing extra to do; workers will see closed=true
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
