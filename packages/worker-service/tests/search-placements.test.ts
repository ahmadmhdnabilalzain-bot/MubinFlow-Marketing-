import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { marketingClientArabicShown } from "@payroll/contract";
import {
  approveTarget, dispatchable, pageOf, placementFiles, placementProblems,
  placementsOf, type PageRead,
} from "../src/search-placements";
import {
  clientStep, newOrder, tick, type SearchOrder, type SearchPorts,
} from "../src/search-order";
import { clientApprove } from "../src/search-client";
import type { Approval } from "../src/search-set";

// made-up places only: the repository is public
const SITE = "https://bakery.example/";
const BRIEF = { sector: "food", areas: ["dubai", "sharjah"] };
const AT = "2026-12-21";
const page = (url: string, title: string, text: string,
  readAt = AT): PageRead => ({ url, title, text, readAt });
const PAGES: PageRead[] = [
  page("https://guide-one.example/best-bakeries",
    "Best bakeries in Dubai | Guide One",
    "Our pick of the best bakery and cafe places in Dubai for bread."),
  page("https://dir-two.example/food",
    "Food directory | Directory Two",
    "A directory of food businesses across the UAE. Add your business."),
  page("https://chamber-three.example/members",
    "Members | Sharjah Trade Association",
    "The association of Sharjah businesses and its members."),
];

describe("the target list", () => {
  const l = placementsOf(PAGES, BRIEF, SITE, AT);
  it("holds only places that were read, each with a URL and a day", () => {
    expect(l.targets).toHaveLength(3);
    for (const t of l.targets) {
      expect(t.url).toMatch(/^https:\/\//);
      expect(t.readAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(t.readAt <= AT).toBe(true);
    }
    expect(l.targets.map((t) => t.kind).sort()).toEqual(["association",
      "directory", "roundup"]);
    expect(placementProblems(l)).toEqual([]);
  });
  it("leaves out a page with no read date, the client's own site, a "
    + "trade in links, a wrong sector, no UAE place, and a repeat", () => {
    const bad = [
      page("https://x1.example/best", "Best bakeries Dubai", "bakery Dubai",
        ""),
      page("https://bakery.example/best", "Best bakeries Dubai",
        "bakery Dubai"),
      page("https://x2.example/best", "Best bakeries Dubai",
        "bakery Dubai. We sell paid links and a guest post."),
      page("https://x3.example/best", "Best gyms in Dubai",
        "gym fitness Dubai"),
      page("https://x4.example/best", "Best bakeries in Paris",
        "bakery bread France"),
      page("https://x5.example/about", "About us", "bakery Dubai"),
      PAGES[0]!, { ...PAGES[0]!, url: PAGES[0]!.url + "/" },
    ];
    const r = placementsOf([...PAGES, ...bad], BRIEF, SITE, AT);
    expect(r.targets).toHaveLength(3);
    expect(r.skipped.map((s) => s.why).sort()).toEqual([
      "it trades in links", "no read date", "no UAE place on the page",
      "not a round-up, directory or association", "not your sector",
      "seen twice", "seen twice", "the client's own site"].sort());
  });
  it("makes no place when no page was read", () => {
    const none = placementsOf([], BRIEF, SITE, AT);
    expect(none.targets).toEqual([]);
    const f = placementFiles(none);
    expect(f["placements/placements.en.md"]).toContain("No public page");
    expect(f["placements/placements.en.md"]).not.toContain("## 1.");
  });
});

describe("the drafted pitches", () => {
  const l = placementsOf(PAGES, BRIEF, SITE, AT);
  it("are written for each place, in English and Arabic, filled", () => {
    for (const t of l.targets) {
      expect(t.pitch.body.en).toContain("bakery.example");
      expect(t.pitch.hello.en + t.pitch.subject.en + t.pitch.body.en)
        .toContain(t.name.length > 0 ? t.name.slice(0, 6) : "?");
      expect(JSON.stringify(t.pitch)).not.toMatch(/\{\w+\}/);
      if (marketingClientArabicShown("search-placements")) {
        expect(t.pitch.body.ar).toMatch(/[\u0600-\u06FF]/);
      } else expect(t.pitch.body.ar).toBe(t.pitch.body.en);
    }
    const bodies = new Set(l.targets.map((t) => t.pitch.body.en));
    expect(bodies.size).toBe(l.targets.length);
  });
  it("hold the Arabic in the store, ready for the gate", () => {
    const store = JSON.parse(readFileSync(new URL(
      "../../../org/client-arabic/groups/search-placements.json",
      import.meta.url), "utf8")) as { ar: Record<string, string | string[]> };
    for (const k of ["subject.roundup", "body.roundup", "body.directory",
      "body.association", "hello", "close"]) {
      expect([store.ar[k]].flat().join("")).toMatch(/[\u0600-\u06FF]/);
    }
  });
  it("carry no price, no promise of a link and no claim", () => {
    const text = JSON.stringify(placementFiles(l));
    expect(text).not.toMatch(/AED|USD|\bprice|guarantee|certified/i);
    expect(text).toContain("never ask for a link");
  });
});

describe("nothing goes out without the client's yes", () => {
  const l = placementsOf(PAGES, BRIEF, SITE, AT);
  it("starts every pitch unsent and offers none to send", () => {
    expect(l.targets.every((t) => t.state === "unsent")).toBe(true);
    expect(dispatchable(l)).toEqual([]);
    expect(placementFiles(l)["placements/placements.en.md"])
      .toContain("not sent");
  });
  it("moves one place only on the client's own yes with its proof", () => {
    const id = l.targets[0]!.id;
    expect(() => approveTarget(l, id, { by: "agent", at: AT,
      proof: "p" })).toThrow(/only the client/);
    expect(() => approveTarget(l, id, { by: "client", at: AT,
      proof: " " })).toThrow(/proof/);
    expect(() => approveTarget(l, "nope", { by: "client", at: AT,
      proof: "p" })).toThrow(/no place/);
    const yes = approveTarget(l, id, { by: "client", at: AT, proof: "tap" });
    expect(dispatchable(yes).map((t) => t.id)).toEqual([id]);
    expect(dispatchable(l)).toEqual([]);
    expect(placementProblems(yes)).toEqual([]);
  });
  it("flags a pitch that left unsent without a yes", () => {
    const forged = { ...l, targets: l.targets.map((t, i) => i === 0
      ? { ...t, state: "approved" as const } : t) };
    expect(placementProblems(forged).join()).toContain("without the "
      + "client's yes");
    expect(dispatchable(forged).length).toBe(0);
  });
});

describe("the page reader", () => {
  it("takes the title and the text of a public page", () => {
    const p = pageOf("https://a.example/x", "<title> Best  cafes </title>"
      + "<script>x()</script><p>Dubai &amp; more</p>", AT);
    expect(p).toEqual({ url: "https://a.example/x", readAt: AT,
      title: "Best cafes", text: "Best cafes Dubai more" });
  });
});

const approvals = JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8"));
const matter = approvals.matters.performance;
const rules = { seat: matter.seat as string };
const ev = [{ url: SITE }];
const ports = (pages?: PageRead[]): SearchPorts => ({
  seen: async (_o: unknown, work: string) =>
    ({ brief: "b", client: "c", work }),
  audit: async (s) => s === "audit-onpage" ? [{ id: "title-missing",
    level: "high", owner: "seo-specialist", count: 1, evidence: ev }] : [],
  approve: async (_s, seat): Promise<Approval> => ({ seat,
    verdict: "approved", at: "", notes: [] }),
  store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip",
  ...(pages ? { placementPages: async () => pages } : {}),
});
async function handedOver(p: SearchPorts): Promise<SearchOrder> {
  const o = newOrder("S-9", "c1", SITE, false, { ...BRIEF, goals: [] }, ["en",
    "ar"]);
  clientStep(o, "brief"); clientStep(o, "readback", "yes");
  clientStep(o, "payment", "evt");
  await tick(o, p, AT, rules);
  clientApprove(o);
  await tick(o, p, AT, rules);
  return o;
}

describe("the order reaches the placements", () => {
  it("puts the list and the pitches in the hand-over pack", async () => {
    const o = await handedOver(ports(PAGES));
    expect(o.done).toContain("handover");
    const names = Object.keys(o.pack ?? {});
    expect(names).toEqual(expect.arrayContaining([
      "placements/placements.en.md", "placements/placements.ar.md",
      "placements/placements.json", "change-set.en.md"]));
    expect(o.zip?.paths).toEqual(expect.arrayContaining([
      "placements/placements.en.md"]));
    expect(o.placements?.targets).toHaveLength(3);
    expect(dispatchable(o.placements!)).toEqual([]);
  });
  it("holds no placement file when no page door is given", async () => {
    const o = await handedOver(ports());
    expect(o.done).toContain("handover");
    expect(Object.keys(o.pack ?? {}).filter((n) =>
      n.startsWith("placements/"))).toEqual([]);
    expect(o.placements).toBeUndefined();
  });
});
