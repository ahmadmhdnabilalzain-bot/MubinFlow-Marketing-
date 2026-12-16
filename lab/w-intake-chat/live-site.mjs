// A real viewer of public pages for the live run (read only, polite:
// a few pages of one site, no pictures, no social network). It turns a
// page's HTML into the cheap read the survey wants.
import {
  marketingOk, marketingRefuse,
} from "../../packages/marketing/src/marketing/index.ts";

const UA = "mubinflow-intake-lab/1 (read-only survey for a test)";
const clip = (s, n) => s.replace(/\s+/g, " ").replace(
  /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, "")
  .trim().slice(0, n);
const strip = (h) => clip(h.replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&"), 100000);
const attr = (tag, name) => new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`,
  "i").exec(tag)?.[1] ?? "";

async function get(url) {
  const r = await fetch(url, { redirect: "follow", headers: {
    "user-agent": UA }, signal: AbortSignal.timeout(20000) });
  return { status: r.status, url: r.url, text: (await r.text())
    .slice(0, 2_000_000) };
}

function linksOf(html, base, hosts) {
  const foot = html.search(/<footer/i);
  const out = [];
  for (const m of html.matchAll(/<a\s[^>]*>([\s\S]*?)<\/a>/gi)) {
    let a;
    try { a = new URL(attr(m[0], "href"), base); } catch { continue; }
    if (!/^https?:$/.test(a.protocol) || out.length >= 120) continue;
    a.hash = "";
    out.push({ text: clip(strip(m[1]), 80), address: clip(a.toString(),
      400), own: hosts.includes(a.hostname.toLowerCase()),
    place: foot >= 0 && m.index > foot ? "footer" : "body" });
  }
  return out;
}

function pageRead(res, hosts) {
  const h = res.text;
  const head = (re) => (re.exec(h)?.[1] ?? "");
  const meta = /<meta\s[^>]*name=["']description["'][^>]*>/i.exec(h)?.[0];
  const canon = /<link\s[^>]*rel=["']canonical["'][^>]*>/i.exec(h)?.[0];
  return { status: res.status, title: clip(strip(head(
    /<title[^>]*>([\s\S]*?)<\/title>/i)), 300),
  description: clip(meta ? attr(meta, "content") : "", 500),
  language: clip(head(/<html[^>]*\slang=["']([^"']*)["']/i), 12),
  headings: [...h.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi)]
    .slice(0, 40).map((m) => ({ level: Number(m[1]),
      text: clip(strip(m[2]), 160) })).filter((x) => x.text),
  words: strip(h).split(" ").filter(Boolean).length,
  links: linksOf(h, res.url, hosts),
  forms: (h.match(/<form[\s>]/gi) ?? []).length,
  canonical: canon && attr(canon, "href") ? clip(attr(canon, "href"), 400)
    : null, hreflang: [], wall: false, dates: [], posts: [] };
}

const refuseHost = (a, allowed) => {
  try { return !allowed.includes(new URL(a).hostname.toLowerCase()); }
  catch { return true; }
};

/** The viewer: `look` is not used by the survey and is refused. */
export function liveSite() {
  return {
    async look() { return marketingRefuse("not-connected", "no browser"); },
    async text(_c, { address, allowed }) {
      if (refuseHost(address, allowed)) {
        return marketingRefuse("site-refused", "not the client's own site");
      }
      try { const r = await get(address);
        return marketingOk({ text: r.text, status: r.status });
      } catch (e) { return marketingRefuse("failed", String(e.message)); }
    },
    async read(_c, { addresses, allowed }) {
      const reads = [];
      for (const address of addresses) {
        if (refuseHost(address, allowed)) {
          reads.push({ address, refused: "not the client's own site" });
          continue;
        }
        try { reads.push({ address, read: pageRead(await get(address),
          allowed) });
        } catch (e) { reads.push({ address, refused: clip(e.message, 300) });
        }
      }
      return marketingOk({ reads });
    },
  };
}
