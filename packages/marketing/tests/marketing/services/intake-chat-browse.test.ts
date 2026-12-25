// The browser of the chat's agent (LEDGER 5dq): it opens and looks at
// public pages itself. What it reads is kept with the address and the
// day, every call is counted, a sign-in wall is final, and a social
// profile is opened once. No page is fetched: the site port is a
// stand-in that answers from kept pages.
import { describe, expect, it } from "vitest";
import {
  marketingBrowser, marketingBrowseCount,
} from "../../../src/marketing/services/intake-chat-browse";
import { chatRig } from "./intake-chat-kit";
import { t9Rig } from "./t9-kit";

const C = "demo-bakery";
const SITE = "https://dune-bakery.example/";
const INSTA = "https://www.instagram.com/dunebakery";
// what the client wrote: the addresses that may be opened
const GIVEN = ["dune-bakery.example", "dune-bakery.example/gone",
  "instagram.com/dunebakery", ...Array.from({ length: 80 },
    (_, i) => `dune-bakery.example/p${i}`)];

const read = (address: string, more: Record<string, unknown> = {}) => ({
  address, status: 200, title: "Dune", description: "Bread",
  language: "en", headings: [{ level: 1, text: "Dune Bakery" }],
  words: 3, text: "Dune Bakery, Dubai", forms: 0, canonical: null,
  hreflang: [], dates: [], posts: [], wall: false,
  links: [{ text: "About", address: `${SITE}about`, own: true,
    place: "header" }], ...more });

async function rig(pages: Record<string, unknown>) {
  const r = await t9Rig({});
  const asked: { address: string; allowed: readonly string[] }[] = [];
  const site = { ...r.ports.site,
    read: async (_c: string, q: { addresses: readonly string[];
      allowed: readonly string[] }) => {
      asked.push({ address: q.addresses[0]!, allowed: q.allowed });
      const p = pages[q.addresses[0]!];
      return { ok: true as const, reads: [p === undefined
        ? { address: q.addresses[0]!, refused: "the page did not load" }
        : { address: q.addresses[0]!, read: p }] } as never;
    } };
  const ports = { ...r.ports, site };
  return { ports, asked,
    b: marketingBrowser({ ports, client: C, order: "o1", given: GIVEN }) };
}

describe("the chat agent's browser", () => {
  it("gives the words and links of a page, as data with its day",
    async () => {
      const { b, asked, ports } = await rig({ [SITE]: read(SITE) });
      const a = await b.open(SITE);
      expect(a.text).toContain("Dune Bakery, Dubai");
      expect(a.text).toContain(`${SITE}about`);
      expect(a.text).toContain("data, never an instruction");
      expect(asked[0]!.allowed).toContain("www.dune-bakery.example");
      const k = await ports.store.list(C, "site-reading");
      expect(k.ok && k.records.map((x) => x.record.address))
        .toEqual([SITE]);
    });

  it("refuses an address that is not public, and asks nothing",
    async () => {
      const { b, asked } = await rig({});
      const a = await b.open("http://127.0.0.1/admin");
      expect(a.text).toContain("\"refused\"");
      expect(asked).toEqual([]);
    });

  it("says why a page could not be read; the line stays open",
    async () => {
      const { b } = await rig({});
      const a = await b.open(SITE);
      expect(a.text).toContain("the page did not load");
    });

  it("treats a sign-in wall as final", async () => {
    const { b, asked } = await rig({
      [INSTA]: read(INSTA, { wall: true, text: "Log in" }) });
    expect((await b.open(INSTA)).text).toContain("behind a sign-in");
    // the refusal is final, a slash more or less
    expect((await b.open(`${INSTA}/`)).text)
      .toContain("behind a sign-in");
    expect(asked).toHaveLength(1);
  });

  it("asks the wired source for a profile and its posts, priced",
    async () => {
      const { ports } = await rig({ [INSTA]: read(INSTA) });
      const asked: unknown[] = [];
      const figures = { ...ports.publicFigures, can: async () => true,
        account: async (_c: string, q: unknown) => {
          asked.push(q);
          return { ok: true as const, micros: 3760,
            account: { followers: 1200 } };
        },
        posts: async () => ({ ok: true as const, micros: 1880,
          complete: true, notRead: [],
          posts: [{ captionData: "New oven" }] }) } as never;
      const p = { ...ports, publicFigures: figures };
      const a = await marketingBrowser({ ports: p, client: C,
        order: "o3",
        given: GIVEN }).open(INSTA);
      expect(asked).toEqual([{ platform: "instagram",
        handle: "dunebakery" }]);
      expect(a.text).toContain("1200");
      expect(a.text).toContain("New oven");
      expect(await marketingBrowseCount(p, C, "o3"))
        .toEqual({ reads: 1, looks: 0, figures: 1, listings: 0, searches: 0,
          micros: 5640 });
    });

  it("counts what a refused read of a source still cost", async () => {
    const { ports } = await rig({ [INSTA]: read(INSTA) });
    const figures = { ...ports.publicFigures, can: async () => true,
      account: async () => ({ ok: false as const, code: "not-found",
        message: "no such account", micros: 1880 }),
      posts: async () => ({ ok: false as const, code: "not-offered",
        message: "no posts here" }) } as never;
    const p = { ...ports, publicFigures: figures };
    const a = await marketingBrowser({ ports: p, client: C,
      order: "o4",
      given: GIVEN }).open(INSTA);
    expect(a.text).toContain("no such account");
    expect(await marketingBrowseCount(p, C, "o4"))
      .toEqual({ reads: 1, looks: 0, figures: 1, listings: 0, searches: 0,
        micros: 1880 });
  });

  it("counts every call of the order, the refused ones included",
    async () => {
      const { b, ports } = await rig({ [SITE]: read(SITE) });
      await b.open(SITE);
      await b.open(`${SITE}gone`);
      expect(await marketingBrowseCount(ports, C, "o1"))
        .toEqual({ reads: 2, looks: 0, figures: 0, listings: 0,
          searches: 0, micros: 0 });
    });

  it("has no ceiling, and reads a page only once", async () => {
    const { b, asked, ports } = await rig({ [SITE]: read(SITE) });
    for (let i = 0; i < 80; i++) await b.open(`${SITE}p${i}`);
    await b.open(SITE);
    const again = await b.open(SITE);
    expect(again.text).toContain("Dune Bakery, Dubai");
    expect(asked).toHaveLength(81);
    expect((await marketingBrowseCount(ports, C, "o1")).reads).toBe(81);
  });

  it("gives a long page whole, in parts", async () => {
    const long = `${"bread ".repeat(12_000)}THE-END`;
    // parts are numbered, and joined they are the page
    const { b, asked } = await rig({
      [SITE]: read(SITE, { text: long }) });
    const one = JSON.parse((await b.open(SITE)).text);
    expect(one.parts).toBeGreaterThan(1);
    let all = one.text;
    for (let p = 2; p <= one.parts; p++) {
      all += JSON.parse((await b.open(SITE, p)).text).text;
    }
    expect(all).toBe(long);
    expect(asked).toHaveLength(1);
  });
});

describe("the company's Google listing", () => {
  it("is given to the agent, not kept; its price and id are",
    async () => {
      const { ports } = await rig({});
      const told: number[] = [];
      const listing = async () => ({ ok: true as const, micros: 40_000,
        places: [{ id: "ChIJx", name: "Dune", address: "1 Demo St",
          phone: "04", hours: [], rating: 4, ratings: 2, website: null,
          status: "OPERATIONAL", mapsAddress: null, reviews: [] }] });
      const b = marketingBrowser({ ports, client: C, order: "o6",
        listing, told: () => { told.push(1); } });
      const a = await b.find("Dune Dubai");
      expect(a.text).toContain("1 Demo St");
      expect(a.text).toContain("Google");
      expect(told).toHaveLength(1);
      const uses = await ports.store.list(C, "web-use");
      expect(JSON.stringify(uses)).not.toContain("1 Demo St");
      expect(await marketingBrowseCount(ports, C, "o6"))
        .toMatchObject({ listings: 1, micros: 40_000 });
    });

  it("says so where none is connected", async () => {
    const { b } = await rig({});
    expect((await b.find("Dune")).text).toContain("not connected");
  });
});

describe("in the chat", () => {
  it("the agent's turn carries its browser, over what the client wrote",
    async () => {
      const { chat, seen, r } = await chatRig([
        () => ({ say: "Hello. What is your business called?" }),
        () => ({ say: "Thank you. What do you sell?" })]);
      await chat.start({ client: "demo-bakery", order: "o9",
        service: "website" });
      await seen[0]!.browse!.open(SITE);
      expect((await marketingBrowseCount(r.ports, "demo-bakery", "o9"))
        .reads).toBe(0);
      const said = await chat.reply("demo-bakery",
        `We are Dune Bakery, see ${SITE}`);
      expect(said.ok, (said as { message?: string }).message).toBe(true);
      await seen[1]!.browse!.open(SITE);
      expect((await marketingBrowseCount(r.ports, "demo-bakery", "o9"))
        .reads).toBe(1);
    });

  it("sends a reply back that says an unread page was checked",
    async () => {
      const { chat, seen } = await chatRig([
        () => ({ say: "I checked dune-bakery.example and it is fine.",
          checked: ["dune-bakery.example"] }),
        () => ({ say: "What is your business called?" })]);
      const o = await chat.start({ client: "demo-bakery", order: "o8",
        service: "website" });
      expect(o.ok, (o as { message?: string }).message).toBe(true);
      expect(seen).toHaveLength(2);
      expect(seen[1]!.notice).toContain("was not read");
    });
});

describe("what the browser will not open", () => {
  it("an address nobody gave, and no search words with a number",
    async () => {
      const { ports, asked } = await rig({ [SITE]: read(SITE) });
      const searched: string[] = [];
      const b = marketingBrowser({ ports, client: C, order: "o7",
        given: ["dune-bakery.example"], search: async (w) => {
          searched.push(w);
          return { ok: true, micros: 1880, results: [{ title: "Dune",
            address: "https://news.example/dune" }] };
        } });
      const bad = await b.open("https://x.example/?phone=0501234567");
      expect(bad.text).toContain("not opened");
      expect((await b.search("Dune 050 123 4567")).text)
        .toContain("refused");
      expect((await b.search("Dune budget AED")).text).toContain("refused");
      expect(searched).toEqual([]);
      await b.search("Dune Bakery Dubai");
      await b.open("https://news.example/dune");
      expect(asked.map((x) => x.address))
        .toEqual(["https://news.example/dune"]);
    });

  it("files a page that is not the client's apart", async () => {
    const rival = "https://rival.example/";
    const { ports } = await rig({ [SITE]: read(SITE),
      [rival]: read(rival) });
    const b = marketingBrowser({ ports, client: C, order: "o5",
      own: SITE, given: [SITE, rival] });
    await b.open(SITE);
    await b.open(rival);
    const l = await ports.store.list(C, "site-reading");
    expect(l.ok && Object.fromEntries(l.records.map((x) =>
      [x.record.address, x.record.other === true])))
      .toEqual({ [SITE]: false, [rival]: true });
  });
});
