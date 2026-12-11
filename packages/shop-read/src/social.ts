// Social links of a page: header and footer links to the networks,
// and the JSON-LD `sameAs` list.
import { parseHTML } from "linkedom";
import { sameAs } from "./jsonld";
import type { Network, SocialLink } from "./types";

const HOSTS: [Network, RegExp][] = [
  ["instagram", /(^|\.)instagram\.com$/], ["tiktok", /(^|\.)tiktok\.com$/],
  ["facebook", /(^|\.)(facebook|fb)\.com$/],
  ["x", /(^|\.)(twitter|x)\.com$/],
  ["youtube", /(^|\.)(youtube\.com|youtu\.be)$/],
  ["snapchat", /(^|\.)snapchat\.com$/],
  ["whatsapp", /(^|\.)(wa\.me|whatsapp\.com)$/],
];
const SHARE = /sharer|share\?|\/share|intent\/(tweet|post)|\/embed\//i;

/** The network of an address, or null. */
export function networkOf(href: string): Network | null {
  try {
    const u = new URL(href);
    if (SHARE.test(u.pathname + u.search)) return null;
    return HOSTS.find(([, r]) => r.test(u.hostname))?.[0] ?? null;
  } catch { return null; }
}

function where(a: Element): SocialLink["from"] {
  for (let e: Element | null = a; e !== null; e = e.parentElement) {
    const t = e.tagName.toLowerCase();
    if (t === "footer") return "footer";
    if (t === "header" || t === "nav") return "header";
  }
  return "page";
}

export function socialOf(html: string, page: string): SocialLink[] {
  const { document: d } = parseHTML(html);
  const out: SocialLink[] = [];
  for (const a of d.querySelectorAll("a[href]")) {
    const h = a.getAttribute("href") ?? "";
    const n = networkOf(h);
    if (n !== null) out.push({ network: n, url: h, page,
      from: where(a) });
  }
  for (const h of sameAs(d)) {
    const n = networkOf(h);
    if (n !== null) out.push({ network: n, url: h, page,
      from: "json-ld" });
  }
  return out;
}

/** One link per network and address (trailing slash and case aside). */
export function uniqueSocial(all: SocialLink[]): SocialLink[] {
  const seen = new Set<string>();
  return all.filter((s) => {
    const k = `${s.network}|${s.url.toLowerCase().replace(/\/+$/, "")}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
