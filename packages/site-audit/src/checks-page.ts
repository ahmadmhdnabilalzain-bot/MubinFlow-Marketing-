// Checks on each page's own markup: title, description, h1,
// canonical, robots meta, viewport, lang, structured data, mixed
// content, pictures. Evidence is the URL, the element and the number.
import { checkJsonLd } from "../../site-look/src/audit-jsonld";
import { croChecks } from "./checks-cro";
import { engineChecks } from "./checks-engines";
import { storeChecks } from "./checks-store";
import { Bag } from "./rules";
import { keyOf, sameSite } from "./site";
import type { Facts } from "./types";

const plain = (u: string) => keyOf(u).replace(/\/$/, "");

function tags(bag: Bag, p: Facts, home: boolean): void {
  const url = p.finalUrl;
  const t = p.title ?? "";
  if (t === "") bag.add("title-missing", { url, element: "<title>" });
  else if (t.length < 20 || t.length > 65) bag.add("title-length", {
    url, element: "<title>", value: `${t.length} chars: ${t}` });
  const d = p.description ?? "";
  if (d === "") bag.add("desc-missing", { url,
    element: "meta[name=description]" });
  else if (d.length < 70 || d.length > 160) bag.add("desc-length", {
    url, element: "meta[name=description]",
    value: `${d.length} chars` });
  if (p.h1.length === 0) bag.add("h1-missing", { url, element: "h1" });
  else if (p.h1.length > 1) bag.add("h1-multiple", { url, element: "h1",
    value: `${p.h1.length} of them` });
  if (/noindex/i.test(p.robotsMeta ?? "")) bag.add(home ? "noindex-home"
    : "noindex", { url, element: "meta[name=robots]",
    value: p.robotsMeta ?? "" });
}

function canonical(bag: Bag, p: Facts): void {
  const url = p.finalUrl;
  if (p.canonical === null) {
    bag.add("canonical-missing", { url, element: "link[rel=canonical]" });
  } else if (!sameSite(new URL(p.canonical).hostname,
    new URL(url).hostname)) {
    bag.add("canonical-offsite", { url, element: "link[rel=canonical]",
      value: p.canonical });
  } else if (plain(p.canonical) !== plain(url)) {
    bag.add("canonical-elsewhere", { url, element: "link[rel=canonical]",
      value: p.canonical });
  }
}

function redirects(bag: Bag, p: Facts): void {
  if (p.chain.length >= 3) bag.add("redirect-chain", { url: p.url,
    value: `${p.chain.length - 1} hops: ${p.chain.map((h) =>
      h.status).join(" > ")}` });
}

function markup(bag: Bag, p: Facts): void {
  const url = p.finalUrl;
  if (!p.viewport) bag.add("viewport-missing", { url,
    element: "meta[name=viewport]" });
  if (!p.lang) bag.add("lang-missing", { url, element: "html" });
  for (const m of p.mixed) bag.add(["script", "link", "iframe"]
    .includes(m.tag) ? "mixed-content-active" : "mixed-content",
  { url, element: m.tag, value: m.url });
}

function images(bag: Bag, p: Facts): void {
  for (const i of p.images) {
    const element = `img src=${i.src}`;
    if (i.alt === null) bag.add("image-alt-missing", { url: p.finalUrl,
      element });
    if (!i.width || !i.height) bag.add("image-no-size", {
      url: p.finalUrl, element });
  }
}

function data(bag: Bag, p: Facts, home: boolean): void {
  if (home && p.jsonLd.length === 0) bag.add("no-structured-data", {
    url: p.finalUrl, element: "script[type=application/ld+json]" });
  checkJsonLd(p.jsonLd).forEach((b, i) => b.issues.forEach((x) => bag.add(
    x.code === "jsonld-parse" ? "jsonld-invalid" : "jsonld-issues",
    { url: p.finalUrl, element: `json-ld block ${i + 1}`,
      value: x.text })));
}

function same(bag: Bag, pages: Facts[], id: string,
  pick: (p: Facts) => string | null, el: string): void {
  const by = new Map<string, Facts[]>();
  for (const p of pages) {
    const v = (pick(p) ?? "").trim();
    if (v !== "") by.set(v, [...by.get(v) ?? [], p]);
  }
  for (const [v, ps] of by) if (ps.length > 1) for (const p of ps) {
    bag.add(id, { url: p.finalUrl, element: el,
      value: `${ps.length} pages: ${v}` });
  }
}

/** Page-by-page checks; `start` is the address of the home page. */
export function pageChecks(bag: Bag, pages: Facts[], start: string): void {
  // two links may end on one page: it is one page, judged once
  const one = new Map<string, Facts>();
  for (const p of pages) {
    const at = keyOf(p.finalUrl);
    redirects(bag, p);
    if (!one.has(at)) one.set(at, p);
  }
  for (const p of one.values()) {
    const home = keyOf(p.url) === keyOf(start);
    tags(bag, p, home);
    canonical(bag, p);
    markup(bag, p);
    images(bag, p);
    data(bag, p, home);
    croChecks(bag, p, home);
    engineChecks(bag, p, home);
    storeChecks(bag, p);
  }
  const unique = [...one.values()];
  same(bag, unique, "title-duplicate", (p) => p.title, "<title>");
  same(bag, unique, "desc-duplicate", (p) => p.description,
    "meta[name=description]");
}
