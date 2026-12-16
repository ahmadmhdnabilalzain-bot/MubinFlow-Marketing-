// The survey of the client's own site (LEDGER 4bl), made once at
// intake and kept for every agent: the pages the site's own map lists
// (or, where it has none, the links from the home page), by language
// and kind; a cheap read of each page up to a bound that is data; and
// then the accounts the site links (see `survey-accounts.ts`).
import {
  MARKETING_SURVEY_LIMITS as LIM, marketingAddressKey,
  type MarketingPageKind, type MarketingPageRead, type MarketingSitePage,
  type MarketingSiteReading, type MarketingSiteSurvey,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingPorts,
} from "../ports";
import { marketingSurveyAccounts } from "./survey-accounts";
import { marketingKeepAll, marketingKeepRecord } from "./survey-keep";
import {
  MARKETING_KIND_ORDER, marketingIsPage, marketingKindFromRead,
  marketingKindOf, marketingLanguageOf, marketingPageAddress,
  marketingParseMap, marketingRobotsMaps,
} from "./survey-map";

/** What a survey needs of the host. */
export type SurveyPorts = Pick<MarketingPorts,
  "store" | "site" | "clock" | "publicFigures">;

/** The bounds of one survey; the contract's if unset. */
export type SurveyOptions = { pages?: number; batch?: number;
  mapFiles?: number };

type Item = { address: string; kind: MarketingPageKind;
  language: string | null; via: "map" | "links" };

const hostsOf = (home: string) => {
  const h = new URL(home).hostname.toLowerCase().replace(/^www\./, "");
  return [h, `www.${h}`];
};

const rank = (k: MarketingPageKind) => MARKETING_KIND_ORDER.indexOf(k);

function itemOf(address: string, via: Item["via"]): Item {
  const a = marketingPageAddress(address);
  return { address: a, kind: marketingKindOf(a),
    language: marketingLanguageOf(a), via };
}

const ownHost = (a: string, hosts: string[]) => {
  try { return hosts.includes(new URL(a).hostname.toLowerCase()); } catch {
    return false;
  }
};

/** The pages of the site's own map: robots first, then the usual
 * place, following map files that name other map files. */
async function mapPages(ports: SurveyPorts, client: string, home: string,
  hosts: string[], limit: number): Promise<string[]> {
  const origin = new URL(home).origin;
  const robots = await ports.site.text(client, { address:
    `${origin}/robots.txt`, allowed: hosts });
  const todo = [...(robots.ok ? marketingRobotsMaps(robots.text) : []),
    `${origin}/sitemap.xml`];
  const seen = new Set<string>();
  const pages: string[] = [];
  while (todo.length > 0 && seen.size < limit) {
    const at = todo.shift()!;
    if (seen.has(at) || !ownHost(at, hosts)) continue;
    seen.add(at);
    const f = await ports.site.text(client, { address: at, allowed: hosts });
    if (!f.ok || f.status >= 400) continue;
    const m = marketingParseMap(f.text);
    todo.push(...m.maps);
    pages.push(...m.pages);
  }
  return pages;
}

type Pool = { items: Map<string, Item>; read: Map<string, MarketingPageRead>;
  refused: Map<string, string> };

/** Reads pages in batches, the most useful kinds first, until the
 * bound; where the site has no map each page's own links join the
 * pool. */
async function readPool(ports: SurveyPorts, client: string, hosts: string[],
  pool: Pool, bound: number, batch: number, discover: boolean) {
  let tried = 0;
  while (tried < bound) {
    const next = [...pool.items.values()].filter((i) =>
      !pool.read.has(i.address) && !pool.refused.has(i.address))
      .sort((a, b) => rank(a.kind) - rank(b.kind))
      .slice(0, Math.min(batch, bound - tried));
    if (next.length === 0) break;
    tried += next.length;
    const r = await ports.site.read(client, { addresses:
      next.map((i) => i.address), allowed: hosts });
    if (!r.ok) {
      for (const i of next) pool.refused.set(i.address, r.message);
      if (r.code === "not-connected") break;
      continue;
    }
    for (const res of r.reads) {
      const key = marketingPageAddress(res.address);
      if ("refused" in res) { pool.refused.set(key, res.refused); continue; }
      pool.read.set(key, res.read);
      if (discover) addLinks(pool, res.read, hosts);
    }
  }
}

function addLinks(pool: Pool, r: MarketingPageRead, hosts: string[]) {
  for (const l of r.links) {
    const a = marketingPageAddress(l.address);
    if (pool.items.size >= LIM.listed || pool.items.has(a)
      || !marketingIsPage(a, hosts)) continue;
    pool.items.set(a, itemOf(a, "links"));
  }
}

function pageRecords(client: string, pool: Pool, home: Item) {
  const lang = (i: Item) => {
    const r = pool.read.get(i.address);
    return (r?.language.slice(0, 2).toLowerCase() || i.language
      || pool.read.get(home.address)?.language.slice(0, 2).toLowerCase()
      || "en");
  };
  return [...pool.items.values()].sort((a, b) => rank(a.kind) - rank(b.kind))
    .map((i, order): MarketingSitePage => ({ client, address: i.address,
      language: lang(i), via: i.via, order,
      kind: marketingKindFromRead(i.kind, pool.read.get(i.address)
        ? { forms: pool.read.get(i.address)!.forms,
          title: pool.read.get(i.address)!.title } : { forms: 0,
          title: "" }) }));
}

/** The read of how many, by kind, from the pages and the readings. */
export function marketingCoverage(pages: readonly { kind: MarketingPageKind;
  address: string }[], read: ReadonlySet<string>) {
  return MARKETING_KIND_ORDER.map((kind) => ({ kind,
    of: pages.filter((p) => p.kind === kind).length,
    read: pages.filter((p) => p.kind === kind && read.has(p.address))
      .length })).filter((r) => r.of > 0);
}

/** Makes the survey of a client's site and keeps it. A second survey
 * replaces the first. */
export async function marketingSiteSurvey(ports: SurveyPorts,
  client: string, o: SurveyOptions = {}) {
  const t = await ports.store.get(client, "intake", client);
  if (!t.ok || t.record.website === undefined) {
    return marketingRefuse("no-website", "the client gave no website");
  }
  const home = marketingPageAddress(t.record.website);
  const hosts = hostsOf(home);
  const now = await ports.clock.now();
  if (!now.ok) return marketingRefuse("no-clock", "no clock");
  const bound = o.pages ?? LIM.pages;
  const listed = (await mapPages(ports, client, home, hosts,
    o.mapFiles ?? LIM.mapFiles)).map((a) => marketingPageAddress(a))
    .filter((a) => marketingIsPage(a, hosts)).slice(0, LIM.listed);
  const pool: Pool = { items: new Map(), read: new Map(),
    refused: new Map() };
  const via = listed.length > 0 ? "map" : "links";
  for (const a of [home, ...listed]) pool.items.set(a, itemOf(a, via));
  await readPool(ports, client, hosts, pool, bound, o.batch ?? LIM.batch,
    via === "links");
  if (pool.read.size === 0) {
    return marketingRefuse("nothing-read", "no page of the site could be "
      + "read: " + ([...pool.refused.values()][0] ?? "no reason given"));
  }
  return keep(ports, client, now.instant, { pool, home, via, bound,
    hosts });
}

async function keep(ports: SurveyPorts, client: string, at: string,
  s: { pool: Pool; home: string; via: "map" | "links"; bound: number;
    hosts: string[] }) {
  const pages = pageRecords(client, s.pool, s.pool.items.get(s.home)!);
  const readings = [...s.pool.read].map(([address, r]) => ({ client,
    address, readAt: at, status: r.status, title: r.title,
    description: r.description, language: r.language,
    headings: r.headings, words: r.words, links: r.links, forms: r.forms,
    canonical: r.canonical, hreflang: r.hreflang,
    ...(r.logos ? { logos: r.logos } : {}) } as MarketingSiteReading));
  const survey: MarketingSiteSurvey = { client, at, source: s.via,
    total: pages.length, read: readings.length, bound: s.bound,
    languages: [...new Set(pages.map((p) => p.language))].sort(),
    byKind: marketingCoverage(pages, new Set(s.pool.read.keys())) };
  const w1 = await marketingKeepAll(ports.store, client, "site-page",
    pages.map((r) => ({ record: r, key: marketingAddressKey(r.address) })));
  const w2 = await marketingKeepAll(ports.store, client, "site-reading",
    readings.map((r) => ({ record: r, key: marketingAddressKey(r.address) })));
  const w3 = await ports.store.transaction(client, async (tx) =>
    marketingKeepRecord(tx, client, "site-survey", survey, client));
  const bad = [w1, w2, w3].find((w) => !w.ok);
  if (bad && !bad.ok) return marketingRefuse("store-failed", String(
    (bad as { message?: string }).message));
  const accounts = await marketingSurveyAccounts(ports, client, at,
    readings);
  return marketingOk({ survey, accounts });
}
