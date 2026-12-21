// Placements of the search order (S12, parity-seo-placements): a list of
// places that may write about the client, read from public pages (a
// round-up, a directory, an association), and one drafted pitch for each
// place in English and Arabic. Nothing is sent: a pitch stays `unsent`
// until the client says yes to that one place, and no code here sends.
// The words are the store's group `search-placements` (LEDGER 4me); the
// words that match a page are in that group too, so code holds no
// Arabic of its own. A page that was not read gives no place.
import {
  marketingClientArabicLines, marketingClientArabicShown,
  marketingClientLine,
} from "@payroll/contract";
import { Fetcher } from "../../site-audit/src/fetch";

export type Words = { en: string; ar: string };
export type Kind = "roundup" | "directory" | "association";

/** A public page as it was read: its address, the day, title and text. */
export type PageRead = { url: string; readAt: string; title: string;
  text: string };

export type Pitch = { subject: Words; hello: Words; body: Words;
  close: Words; sign: Words };

/** One place. `state` is `unsent` until the client's yes; `sent` does
 * not exist here because nothing in this file sends. */
export type Target = { id: string; kind: Kind; url: string; name: string;
  title: string; readAt: string; area: string; pitch: Pitch;
  state: "unsent" | "approved"; yes?: { at: string; proof: string } };

export type PlacementList = { site: string; client: string; at: string;
  sector: string; targets: Target[];
  skipped: { url: string; why: string }[] };

/** What the form said that the reading needs. */
export type PlacementBrief = { sector: string; areas: string[] };

const MAX_TARGETS = 25;
const real = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d)
  && new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d;
const DAY = { test: real };
const GROUP = "search-placements";
const KINDS: Kind[] = ["association", "directory", "roundup"];

type Raw = { en: string; ar: string };
const rawOf = (group: string) => new Map(marketingClientArabicLines(group)
  .map((l) => [l.id.slice(`client.${group}.`.length), l] as [string, Raw]));

/** The match words of one key, in both languages, lower case. */
function wordsOf(key: string): string[] {
  const l = rawOf(GROUP).get(key);
  return l === undefined ? [] : `${l.en},${l.ar}`.toLowerCase()
    .split(/[,\u060C]/).map((w) => w.trim()).filter(Boolean);
}

const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whether any word is in the text; a Latin word must stand alone. */
function has(text: string, words: string[]): string[] {
  const t = text.toLowerCase();
  return words.filter((w) => /^[a-z0-9 -]+$/.test(w)
    ? new RegExp(`(^|[^a-z])${esc(w)}($|[^a-z])`).test(t) : t.includes(w));
}

/** The name of a store form choice in both languages. */
function formName(kind: "sector" | "area", id: string): Words {
  const l = rawOf("search").get(`form.${kind}.${id}`);
  const shown = marketingClientArabicShown("search");
  return { en: l?.en ?? id, ar: shown && l?.ar ? l.ar : l?.en ?? id };
}

function say(id: string, vars: (l: "en" | "ar") => Record<string, string>):
  Words {
  const key = `${GROUP}.${id}`;
  const en = marketingClientLine(key, vars("en")).en;
  const ar = marketingClientArabicShown(GROUP)
    ? marketingClientLine(key, vars("ar")).ar : en;
  return { en, ar };
}

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/** The place's own name: the last part of its title, else its host. */
function nameOf(p: PageRead): string {
  const parts = p.title.split(/\s+[|\u2013\u2014-]\s+/).map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 1]! : host(p.url);
}

function kindOf(p: PageRead): Kind | null {
  for (const part of [p.title, p.text.slice(0, 600)]) {
    for (const k of KINDS) {
      if (has(part, wordsOf(`match.${k}`)).length > 0) return k;
    }
  }
  return null;
}

/** Why a page is not a place; null when it is one. */
function refuse(p: PageRead, site: string, at: string,
  b: PlacementBrief): { why: string; kind?: undefined; area?: undefined }
  | { kind: Kind; area: string; why?: undefined } {
  let u: URL;
  try { u = new URL(p.url); } catch { return { why: "not an address" }; }
  if (!/^https?:$/.test(u.protocol)) return { why: "not a web page" };
  if (host(p.url) === host(site)) return { why: "the client's own site" };
  if (!DAY.test(p.readAt) || p.readAt > at) return { why: "no read date" };
  const all = `${p.title}\n${p.text}`;
  if (has(all, wordsOf("match.spam")).length > 0) {
    return { why: "it trades in links" };
  }
  const kind = kindOf(p);
  if (!kind) return { why: "not a round-up, directory or association" };
  const area = b.areas.find((a) => has(all, [formName("area", a).en
    .toLowerCase(), formName("area", a).ar.toLowerCase()]).length > 0);
  const place = area !== undefined || has(all, wordsOf("match.uae")).length;
  if (!place) return { why: "no UAE place on the page" };
  const sector = has(all, wordsOf(`match.${b.sector}`)).length > 0;
  if (kind === "roundup" && !sector) return { why: "not your sector" };
  return { kind, area: area ?? b.areas[0] ?? "" };
}

function pitchOf(t: { kind: Kind; name: string; title: string;
  area: string }, client: string, site: string, sector: string): Pitch {
  const full = client === host(site) ? client
    : `${client} (${host(site)})`;
  const v = (l: "en" | "ar") => ({ target: t.name, title: t.title, client,
    full, sector: l === "en" ? formName("sector", sector).en.toLowerCase()
      : formName("sector", sector).ar,
    area: formName("area", t.area)[l] });
  return { subject: say(`subject.${t.kind}`, v), hello: say("hello", v),
    body: say(`body.${t.kind}`, v), close: say("close", v),
    sign: say("sign", v) };
}

/** The list of places from the pages that were read. A page that is no
 * place is listed in `skipped` with the reason; none is made up. */
export function placementsOf(pages: PageRead[], b: PlacementBrief,
  site: string, at: string, client = host(site)): PlacementList {
  const targets: Target[] = [];
  const skipped: PlacementList["skipped"] = [];
  const seen = new Set<string>();
  for (const p of [...pages].sort((a, c) => a.url.localeCompare(c.url))) {
    const r = refuse(p, site, at, b);
    const key = p.url.replace(/#.*$/, "").replace(/\/$/, "");
    if (r.why !== undefined) { skipped.push({ url: p.url, why: r.why }); }
    else if (seen.has(key)) skipped.push({ url: p.url, why: "seen twice" });
    else if (targets.length >= MAX_TARGETS) {
      skipped.push({ url: p.url, why: "the list is full" });
    } else {
      seen.add(key);
      const t = { kind: r.kind, name: nameOf(p), title: p.title,
        area: r.area };
      targets.push({ id: `t${targets.length + 1}-${host(p.url)}`,
        kind: r.kind, url: p.url, name: t.name, title: p.title,
        readAt: p.readAt, area: r.area,
        pitch: pitchOf(t, client, site, b.sector), state: "unsent" });
    }
  }
  return { site, client, at, sector: b.sector, targets, skipped };
}

/** What the list needs before it reaches the client; [] when ready. */
export function placementProblems(l: PlacementList): string[] {
  const out: string[] = [];
  const raw = new Map([...rawOf(GROUP)]);
  const arabic = /[\u0600-\u06FF]/;
  for (const k of ["subject.roundup", "body.roundup", "body.directory",
    "body.association", "hello", "close"]) {
    if (!arabic.test(raw.get(k)?.ar ?? "")) {
      out.push(`the Arabic of ${k} is missing in the store`);
    }
  }
  for (const t of l.targets) {
    if (!/^https?:\/\//.test(t.url)) out.push(`${t.id}: no address`);
    if (!DAY.test(t.readAt) || t.readAt > l.at) {
      out.push(`${t.id}: no read date`);
    }
    if (t.pitch.body.en.trim() === "") out.push(`${t.id}: no English pitch`);
    if (t.pitch.body.ar.trim() === "") out.push(`${t.id}: no Arabic pitch`);
    if (/\{\w+\}/.test(JSON.stringify(t.pitch))) {
      out.push(`${t.id}: a slot is not filled`);
    }
    if (t.state !== "unsent" && t.yes === undefined) {
      out.push(`${t.id}: out of the unsent state without the client's yes`);
    }
  }
  return out;
}

/** The client's yes for one place; nothing else moves a pitch out of
 * `unsent`. A new list is returned; the proof is the client's own act. */
export function approveTarget(l: PlacementList, id: string,
  yes: { by: string; at: string; proof: string }): PlacementList {
  if (yes.by !== "client") throw new Error("only the client says yes");
  if (yes.proof.trim() === "") throw new Error("a yes needs its proof");
  if (!l.targets.some((t) => t.id === id)) {
    throw new Error(`no place ${id}`);
  }
  return { ...l, targets: l.targets.map((t) => t.id !== id ? t
    : { ...t, state: "approved" as const,
      yes: { at: yes.at, proof: yes.proof } }) };
}

/** The pitches that may go out: only those with the client's yes. */
export const dispatchable = (l: PlacementList): Target[] =>
  l.targets.filter((t) => t.state === "approved" && t.yes !== undefined);

/** The order's step: reads the pages through the port, once. Absent
 * port: no list, and the pack holds no placement file. */
export async function placementsStep(
  o: { site: string; brief?: { sector: string; areas: string[] };
    placements?: PlacementList },
  p: { placementPages?: (site: string) => Promise<PageRead[]> },
  at: string): Promise<PlacementList | undefined> {
  if (o.placements) return o.placements;
  if (!p.placementPages || !o.brief) return undefined;
  const pages = await p.placementPages(o.site);
  const list = placementsOf(pages, o.brief, o.site, at.slice(0, 10));
  const bad = placementProblems(list);
  if (bad.length > 0) throw new Error(bad.join("; "));
  return list;
}

const day = (iso: string, lang: "en" | "ar") => new Intl.DateTimeFormat(
  lang === "ar" && marketingClientArabicShown(GROUP) ? "ar-AE-u-nu-latn"
    : "en-GB", { day: "numeric",
    month: "short", year: "numeric", timeZone: "UTC" })
  .format(new Date(`${iso}T00:00:00Z`));

function section(l: PlacementList, lang: "en" | "ar"): string {
  const w = (id: string, vars: Record<string, string> = {}) =>
    say(id, () => vars)[lang];
  const head = [`# ${w("file.title", { client: l.client })}`, "",
    w("file.lead"), "", `${l.site} · ${l.at}`, ""];
  if (l.targets.length === 0) return [...head, w("file.none"), ""]
    .join("\n");
  const body = l.targets.flatMap((t, n) => [`## ${n + 1}. ${t.name}`, "",
    `${t.url}`, `${w(`file.kind.${t.kind}`)} · ${w("file.read",
      { day: day(t.readAt, lang) })} · ${w("file.state")}`, "",
    `**${t.pitch.subject[lang]}**`, "", t.pitch.hello[lang], "",
    t.pitch.body[lang], "", t.pitch.close[lang], "", t.pitch.sign[lang],
    ""]);
  return [...head, ...body, w("note.unsent"), "", w("note.links"), ""]
    .join("\n");
}

/** The pack's placement files; none when no pages were asked for. */
export function placementFiles(l: PlacementList | undefined):
  Record<string, string> {
  if (!l) return {};
  return { "placements/placements.en.md": section(l, "en"),
    "placements/placements.ar.md": section(l, "ar"),
    "placements/placements.json": JSON.stringify(l, null, 2) + "\n" };
}

const TAGS = /<(script|style|noscript)[\s\S]*?<\/\1>|<[^>]+>/gi;

/** A public page's title and text from its HTML (read only). */
export function pageOf(url: string, html: string, at: string): PageRead {
  const t = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "";
  const text = html.replace(TAGS, " ").replace(/&nbsp;|&amp;/g, " ")
    .replace(/\s+/g, " ").trim().slice(0, 6000);
  return { url, readAt: at, title: t.replace(/\s+/g, " ").trim(), text };
}

/** Reads the seed addresses as a visitor: GET only, robots asked, one
 * request a second to a host. A page that cannot be read is left out. */
export async function readPages(urls: string[], at: string,
  gapMs = 1000): Promise<PageRead[]> {
  const f = new Fetcher({ gapMs });
  const out: PageRead[] = [];
  for (const url of urls) {
    try {
      const g = await f.get(url);
      if (g.status === 200 && /html/.test(g.type)) {
        out.push(pageOf(g.finalUrl, g.body, at));
      }
    } catch { /* not read: no place is made from it */ }
  }
  return out;
}
