import * as cheerio from "cheerio";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;

const OBFUSCATED_RE =
  /\b([A-Z0-9._%+-]+)\s*(?:\[\s*at\s*\]|\(\s*at\s*\)|\{\s*at\s*\}|\s+at\s+|@)\s*([A-Z0-9.-]+)\s*(?:\[\s*dot\s*\]|\(\s*dot\s*\)|\{\s*dot\s*\}|\s+dot\s+|\.)\s*([A-Z]{2,})\b/gi;

const CONTACT_HINTS = [
  "contact",
  "contact-us",
  "contactus",
  "about",
  "about-us",
  "team",
  "support",
  "help",
  "get-in-touch",
  "reach",
  "company",
  "press",
  "media",
  "imprint",
  "impressum",
  "legal",
  "privacy",
  "terms",
];

const COMMON_PATHS = [
  "/contact",
  "/contact-us",
  "/about",
  "/about-us",
  "/team",
  "/company",
  "/press",
  "/privacy",
  "/privacy-policy",
  "/terms",
  "/legal",
  "/imprint",
  "/impressum",
  "/support",
];

const BAD_EXT = /\.(png|jpe?g|gif|svg|webp|pdf|zip|ico|css|js|woff2?)$/i;
const BAD_LOCAL =
  /^(?:example|test|noreply|no-reply|donotreply|email|your|name|info@example|user|admin@localhost|user@domain|you@|someone@|email@|name@|firstname|lastname|spam)$/i;
const BAD_DOMAIN =
  /(?:sentry(?:-\w+)?\.(?:io|wixpress\.com)|wixpress\.com|ingest\.sentry|datadoghq|segment\.com|googletagmanager|google-analytics|cloudfront|amazonaws|intercom|mixpanel|hotjar|hubspot|salesforce|zendesk|bugsnag|rollbar|newrelic|fullstory|heapanalytics|statuspage|pagerduty|stripe\.com|vercel\.com|u\.nextjs\.org|example\.(?:com|org|net)|domain\.com|yourdomain\.com|sendgrid\.net|mailgun\.org|postmark|your-email\.com|emailprotection|fontawesome\.com|webflow\.com|squarespace\.com|framer\.com|notion\.(?:so|site)|getform\.io|formspree\.io|typeform\.com|calendly\.com|linkedin\.com|twitter\.com|x\.com|facebook\.com|instagram\.com|github\.com|youtube\.com|google\.com|apple\.com|microsoft\.com|githubusercontent\.com|w3\.org|schema\.org|sha256|png|jpg|jpeg|gif|svg|webp)$/i;
const HEX_LOCAL = /^[a-f0-9]{24,}$/i;
const GOOD_PREFIX =
  /^(?:hello|hi|hey|info|contact|press|media|team|founders|founder|support|help|careers|jobs|sales|partnerships|bd|biz|admin|office|mail|inquiries|get|reach)\b/i;

type FoundEmail = { email: string; via: string };

function normalize(u: string, base: string): string | null {
  try {
    return new URL(u, base).toString();
  } catch {
    return null;
  }
}

function hostOf(u: string): string | null {
  try {
    return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

const MAX_BYTES = 400_000;

async function fetchText(
  url: string,
  timeoutMs = 6_000,
  parentSignal?: AbortSignal
): Promise<string | null> {
  if (parentSignal?.aborted) return null;
  const ctrl = new AbortController();
  const onParentAbort = () => ctrl.abort();
  parentSignal?.addEventListener("abort", onParentAbort, { once: true });
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "text/html,*/*" },
      redirect: "follow",
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") ?? "";
    if (!ct.includes("text") && !ct.includes("html")) return null;
    const cl = res.headers.get("content-length");
    if (cl && Number(cl) > 8_000_000) return null;
    if (!res.body) return null;
    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: false });
    let out = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      out += decoder.decode(value, { stream: true });
      if (out.length >= MAX_BYTES) {
        try {
          await reader.cancel();
        } catch {
          // ignore
        }
        break;
      }
    }
    return out.slice(0, MAX_BYTES);
  } catch {
    return null;
  } finally {
    clearTimeout(t);
    parentSignal?.removeEventListener("abort", onParentAbort);
  }
}

function yieldTick(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve));
}

function decodeCfEmail(hex: string): string | null {
  if (hex.length < 4 || hex.length % 2) return null;
  try {
    const key = parseInt(hex.slice(0, 2), 16);
    let out = "";
    for (let i = 2; i < hex.length; i += 2) {
      const byte = parseInt(hex.slice(i, i + 2), 16) ^ key;
      out += String.fromCharCode(byte);
    }
    return /\S+@\S+\.\S+/.test(out) ? out : null;
  } catch {
    return null;
  }
}

function isValidEmail(e: string): boolean {
  if (BAD_EXT.test(e)) return false;
  const [local, domain] = e.split("@");
  if (!local || !domain) return false;
  if (local.length > 64 || domain.length > 253) return false;
  if (BAD_LOCAL.test(local)) return false;
  if (HEX_LOCAL.test(local)) return false;
  if (BAD_DOMAIN.test(domain)) return false;
  if (!/\./.test(domain)) return false;
  return true;
}

function extractEmails(html: string): FoundEmail[] {
  const found = new Map<string, string>();
  const add = (raw: string, via: string) => {
    const e = raw.trim().toLowerCase().replace(/\.$/, "");
    if (!e || !isValidEmail(e)) return;
    if (!found.has(e)) found.set(e, via);
  };

  const $ = cheerio.load(html);

  $("a[href^='mailto:']").each((_, el) => {
    const href = $(el).attr("href") ?? "";
    const m = href.replace(/^mailto:/i, "").split("?")[0].trim();
    if (m) add(m, "mailto");
  });

  $("a.__cf_email__, [data-cfemail]").each((_, el) => {
    const hex = $(el).attr("data-cfemail") ?? "";
    const decoded = decodeCfEmail(hex);
    if (decoded) add(decoded, "cloudflare");
  });

  $("script[type='application/ld+json']").each((_, el) => {
    const raw = $(el).contents().text();
    try {
      const data = JSON.parse(raw) as unknown;
      const walk = (node: unknown) => {
        if (!node) return;
        if (typeof node === "string") {
          const m = node.match(EMAIL_RE);
          if (m) for (const e of m) add(e, "json-ld");
          return;
        }
        if (Array.isArray(node)) {
          for (const n of node) walk(n);
          return;
        }
        if (typeof node === "object") {
          for (const v of Object.values(node as Record<string, unknown>)) walk(v);
        }
      };
      walk(data);
    } catch {
      // ignore
    }
  });

  $("meta").each((_, el) => {
    for (const attr of ["content", "value"] as const) {
      const v = $(el).attr(attr);
      if (!v) continue;
      const m = v.match(EMAIL_RE);
      if (m) for (const e of m) add(e, "meta");
    }
  });

  const rawText = $("body").text() + " " + html;

  const textEmails = rawText.match(EMAIL_RE) ?? [];
  for (const e of textEmails) add(e, "text");

  OBFUSCATED_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = OBFUSCATED_RE.exec(rawText))) {
    const candidate = `${match[1]}@${match[2]}.${match[3]}`;
    add(candidate, "obfuscated");
  }

  return [...found.entries()].map(([email, via]) => ({ email, via }));
}

function rankEmails(emails: FoundEmail[], siteHost: string | null): FoundEmail[] {
  return emails
    .map((f) => {
      const [local, domain] = f.email.split("@");
      const domainMatches =
        siteHost !== null &&
        (domain === siteHost ||
          domain.endsWith("." + siteHost) ||
          siteHost.endsWith("." + domain));
      const goodPrefix = GOOD_PREFIX.test(local);
      let score = 0;
      if (domainMatches) score += 100;
      if (goodPrefix) score += 20;
      if (f.via === "mailto") score += 10;
      if (f.via === "cloudflare") score += 10;
      if (f.via === "json-ld") score += 5;
      if (/^[a-z]+@/.test(f.email)) score += 2;
      return { f, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.f);
}

function findContactLinks(html: string, base: string): string[] {
  const $ = cheerio.load(html);
  const urls = new Set<string>();
  const baseHost = hostOf(base);
  if (!baseHost) return [];
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href") ?? "";
    const text = ($(el).text() ?? "").toLowerCase();
    const hrefL = href.toLowerCase();
    if (!CONTACT_HINTS.some((h) => hrefL.includes(h) || text.includes(h))) return;
    const n = normalize(href, base);
    if (!n) return;
    const host = hostOf(n);
    if (!host) return;
    if (host !== baseHost && !host.endsWith("." + baseHost)) return;
    urls.add(n);
  });
  return [...urls].slice(0, 6);
}

async function tryOrigins(
  website: string,
  signal: AbortSignal
): Promise<{ url: string; html: string } | null> {
  const cleaned = website.trim().replace(/\/$/, "");
  const seed = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  const variants = new Set<string>();
  variants.add(seed);
  try {
    const u = new URL(seed);
    const host = u.hostname;
    const altHost = host.startsWith("www.") ? host.slice(4) : `www.${host}`;
    variants.add(`${u.protocol}//${altHost}${u.pathname}${u.search}`);
    variants.add(`https://${host}`);
    variants.add(`https://${altHost}`);
    if (u.protocol === "https:") variants.add(`http://${host}`);
  } catch {
    // ignore
  }
  for (const v of variants) {
    if (signal.aborted) return null;
    const html = await fetchText(v, 6_000, signal);
    if (html && html.length > 200) return { url: v, html };
  }
  return null;
}

export async function findEmailForWebsite(
  website: string,
  budgetMs = 20_000
): Promise<{
  email: string | null;
  source: string | null;
  allEmails: string[];
  skipped?: boolean;
}> {
  const budget = new AbortController();
  const started = Date.now();
  const budgetTimer = setTimeout(() => budget.abort(), budgetMs);
  const remaining = () => budgetMs - (Date.now() - started);

  try {
    const first = await tryOrigins(website, budget.signal);
    if (!first)
      return {
        email: null,
        source: null,
        allEmails: [],
        skipped: budget.signal.aborted,
      };
    const { url: homeUrl, html: home } = first;
    const siteHost = hostOf(homeUrl);

    const aggregated = new Map<string, { via: string; source: string }>();
    const record = (found: FoundEmail[], source: string) => {
      for (const f of found)
        if (!aggregated.has(f.email))
          aggregated.set(f.email, { via: f.via, source });
    };

    await yieldTick();
    record(extractEmails(home), homeUrl);

    if (![...aggregated.keys()].some((e) => e.split("@")[1] === siteHost)) {
      const linkTargets = findContactLinks(home, homeUrl);
      const origin = (() => {
        try {
          return new URL(homeUrl).origin;
        } catch {
          return null;
        }
      })();
      const probePaths = origin ? COMMON_PATHS.map((p) => origin + p) : [];
      const visited = new Set<string>([homeUrl]);
      const queue = [...new Set([...linkTargets, ...probePaths])].filter(
        (u) => !visited.has(u)
      );

      for (const u of queue.slice(0, 10)) {
        if (budget.signal.aborted || remaining() < 2_000) break;
        visited.add(u);
        const pageTimeout = Math.min(5_000, remaining());
        const page = await fetchText(u, pageTimeout, budget.signal);
        if (!page) continue;
        await yieldTick();
        record(extractEmails(page), u);
        const hasDomainMatch = [...aggregated.keys()].some(
          (e) => e.split("@")[1] === siteHost
        );
        if (hasDomainMatch && aggregated.size >= 3) break;
      }
    }

    if (aggregated.size === 0)
      return {
        email: null,
        source: null,
        allEmails: [],
        skipped: budget.signal.aborted,
      };

    const emails: FoundEmail[] = [...aggregated.entries()].map(([email, v]) => ({
      email,
      via: v.via,
    }));
    const ranked = rankEmails(emails, siteHost);
    const best = ranked[0];
    return {
      email: best.email,
      source: aggregated.get(best.email)?.source ?? homeUrl,
      allEmails: ranked.map((r) => r.email),
    };
  } finally {
    clearTimeout(budgetTimer);
  }
}
