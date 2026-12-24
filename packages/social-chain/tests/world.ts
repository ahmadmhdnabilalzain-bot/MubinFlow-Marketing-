// The invented world of "Nursery Nook" (Dubai baby furniture): its
// shop, the rivals and their accounts, all recorded adapters.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { WalledError } from "@payroll/marketing-ig-fetch";
import { recordedAudio, recordedDescriber, recordedFetcher, recordedOcr,
  recordedSource, type Seams } from "@payroll/marketing-ig-study";
import type { Beat, WriteRequest, Writer }
  from "@payroll/marketing-package-plan";
import type { IgProfile, SearchHit, SiteFacts }
  from "@payroll/marketing-rival-find";
import type { Fetcher } from "@payroll/marketing-shop-read";
import type { ChainInput, ChainSeams } from "../src";
import { made, makePool, pattern, type Made, type Slot }
  from "./media";

export const NOW = new Date("2026-12-11T00:00:00Z");
const ORIGIN = "https://nurserynook.example";

const product = (id: number, title: string, type: string, price: string,
  ok: boolean) => ({ id, title, handle: title.toLowerCase()
  .replace(/ /g, "-"), product_type: type, images: [],
  variants: [{ title: "Default", price, available: ok, sku: `S${id}`,
    compare_at_price: null }] });

const catalogue = [
  product(1, "Haven Oak Cot", "Cots", "899.00", true),
  product(2, "Cloud Changing Table", "Changing Tables", "650.00", false),
  product(3, "Willow Toddler Bed", "Beds", "999.00", true),
  product(4, "Pebble Rocker", "Nursery Furniture", "450.00", true),
];

const page = (body: string) => ({ status: 200, finalUrl: ORIGIN,
  type: "text/html", body: `<html><body>${body}</body></html>` });

/** The shop as a recorded fetcher; `empty` is a shop with no products. */
export function shopFetcher(empty = false): Fetcher {
  return { async get(url) {
    const u = new URL(url);
    if (u.pathname === "/products.json") {
      const first = u.searchParams.get("page") === "1";
      return { status: 200, finalUrl: url, type: "application/json",
        body: JSON.stringify({ products: first && !empty ? catalogue
          : [] }) };
    }
    if (u.pathname === "/") return page("<div class=\"announce\">Free "
      + "delivery across Dubai.</div><a href=\"https://www.instagram.com"
      + "/nurserynook.ae/\">IG</a>");
    if (u.pathname.startsWith("/products/")) return page("AED 899");
    return null;
  } };
}

const uae = "Call +971 4 555 0100. Prices in AED. Free delivery across "
  + "Dubai.";
const site = (host: string, name: string, cats: string[]): SiteFacts =>
  ({ url: `https://${host}/`, name, categories: cats, text: uae,
    links: [`https://www.instagram.com/${name.toLowerCase()
      .replace(/[^a-z]/g, "")}/`] });

const GOOD = ["Cots", "Beds", "Changing Tables", "Nursery Furniture"];
/** In rank order: followers fall, so the order is fixed. */
export const RIVALS = [
  { host: "littlehaven.example", name: "Little Haven", followers: 50000 },
  { host: "cotandcrib.example", name: "Cot Crib", followers: 40000 },
  { host: "nestlings.example", name: "Nestlings", followers: 30000 },
  { host: "snoozy.example", name: "Snoozy", followers: 20000 },
  { host: "oakbaby.example", name: "Oak Baby", followers: 10000 },
  { host: "dreamcot.example", name: "Dream Cot", followers: 5000 },
];
export const handleOf = (name: string) =>
  name.toLowerCase().replace(/[^a-z]/g, "");

const sites: SiteFacts[] = [
  ...RIVALS.map((r) => site(r.host, r.name, GOOD)),
  site("tinytoys.example", "Tiny Toys", ["Baby toys", "Plush"]),
  { ...site("dubaicribs.example", "Dubai Cribs", GOOD),
    text: "Cribs and cots, shipped worldwide. Prices on request." },
];

export interface Shape {
  /** Posts: the client's; each rival's; the first rival's. */
  client: Slot[]; rival: Slot[]; first?: Slot[];
  /** Hosts that do not turn up in the search. */
  drop?: string[]; walled?: string[]; emptyShop?: boolean;
  noPosts?: string[];
}

const MIXED: Slot[] = ["reel", "pic", "motion", "pic", "car", "reel"];
export const standard: Shape = { client: pattern(30, ["pic", "reel",
  "pic", "pic"]), rival: pattern(14, MIXED),
first: pattern(34, MIXED) };

/** Recorded writer: valid beats for every kind; counts its calls. */
export function writer(bad = false): Writer & { calls: number } {
  const beat = (t: number, voice = "A cot for every night"): Beat =>
    ({ t, picture: "cot in a sunlit room", voice, text: "Cot" });
  const w = { calls: 0, async write(r: WriteRequest) {
    w.calls += 1;
    const hook = `Stop: ${r.topic}`;
    const cover = "Safe cots, Dubai";
    if (bad) return { hook, cover, beats: [] };
    if (r.kind === "picture") return { hook, cover, beats: [beat(0, "")] };
    if (r.kind === "carousel" || r.kind === "story") {
      return { hook, cover, beats:
        Array.from({ length: r.slides! }, (_, i) => beat(i, "")) };
    }
    return { hook, cover, beats: [beat(0, "Sleep safe"), beat(2),
      beat(10), beat(16)] };
  } };
  return w;
}

export function world(shape: Shape = standard) {
  const root = mkdtempSync(path.join(tmpdir(), "social-chain-"));
  const pool = makePool(path.join(root, "pool"));
  const accounts = new Map<string, Made>();
  const put = (h: string, slots: Slot[], soft: boolean) =>
    accounts.set(h, made(h, slots, pool, soft));
  put("nurserynook.ae", shape.client, false);
  RIVALS.forEach((r, i) => put(handleOf(r.name),
    i === 0 && shape.first ? shape.first : shape.rival, i % 2 === 1));
  const describer = recordedDescriber();
  const everything = [...accounts.values()];
  const files = Object.assign({}, ...everything.map((m) => m.files));
  const ocr = Object.assign({}, ...everything.map((m) => m.ocr));
  const study = (handle: string): Seams => {
    const m = accounts.get(handle)!;
    const source = recordedSource(
      shape.noPosts?.includes(handle) ? [] : m.posts, 12);
    if (shape.walled?.includes(handle)) {
      return { ...base(), source: { async page() {
        throw new WalledError({ status: "walled", seen: "login_required",
          httpStatus: 200 });
      } } };
    }
    return { ...base(), source };
  };
  const base = () => ({ fetcher: recordedFetcher(files),
    audio: recordedAudio({}, { voice: "human", music: true,
      changeBy2s: false }),
    ocr: recordedOcr(ocr), describer });
  const searchSeen: string[] = [];
  const hits = (): SearchHit[] => sites
    .filter((s) => !shape.drop?.includes(new URL(s.url).hostname))
    .map((s) => ({ url: s.url, title: s.name, snippet: "" }));
  const profile = (h: string): IgProfile | undefined => {
    const r = RIVALS.find((x) => handleOf(x.name) === h);
    return r ? { handle: h, followers: r.followers, verified: true }
      : { handle: h, followers: 99999, verified: true };
  };
  const w = writer();
  const seams: ChainSeams = {
    shop: { fetcher: shopFetcher(shape.emptyShop), now: () => NOW },
    rivals: { search: { async search(q) {
      searchSeen.push(q); return hits();
    } },
      sites: { read: async (u) => sites.find((s) => s.url === u) },
      instagram: { profile: async (h) => profile(h),
        postsSince: async () => 10 } },
    study, writer: w,
    settings: { hourlyRateAed: 120, rate: 0.9, network: "instagram.reel" },
  };
  const input: ChainInput = { url: ORIGIN, handle: "nurserynook.ae",
    pkg: "twice-a-week", name: "Nursery Nook", now: NOW,
    languages: ["en"],
    workDir: path.join(root, "work"), ratePerSecond: 0.01 };
  return { root, seams, input, describer, searchSeen, writer: w, accounts };
}
