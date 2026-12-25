// The client's examples (LEDGER 5dv): a name is enough once the client
// confirms the page shown, it is opened before it is recorded, and what
// was seen is kept with the day and pictures. No page is fetched.
import { MarketingBenchmark } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingChatBrowser }
  from "../../../src/marketing/services/intake-chat-web";
import {
  marketingExampleFault, marketingExamplesFilled,
} from "../../../src/marketing/services/intake-chat-examples";
import { marketingScopeBenchmarks }
  from "../../../src/marketing/services/intake-chat-scope";
import { t9Rig } from "./t9-kit";

const AT = "2026-12-25T10:00:00.000Z";
const URL_ = "https://cartier.example/";
const INSTA = "https://www.instagram.com/goldhouse";
const c = (text: string) => ({ from: "client", at: AT, text });
const a = (text: string) => ({ from: "agent", at: AT, text });
const SHOWN = [c("I love Cartier"), a(`Is it ${URL_} ?`), c("yes")];
const YES_ = { confirmed: true, words: "yes" };
const state = (turns: object[], benchmarks: object[] = []) => ({
  client: "demo-bakery", order: "o1", service: "website", floor: {},
  benchmarks, turns }) as never;
const EX = { named: "Cartier", url: URL_, like: "the calm pages",
  dislikes: "nothing", saw: "large pictures, few words" };
const SENT = { ...EX, confirm: YES_ };
const scope = (turns: object[], b: object) => marketingScopeBenchmarks(
  state(turns), { say: "ok", benchmarks: [b] } as never, true);

const siteOf = (wall = false) => ({ read: async (_c: string,
  q: { addresses: readonly string[] }) => ({ ok: true as const,
  reads: [{ address: q.addresses[0]!, read: { address: q.addresses[0]!,
    status: 200, title: "C", description: "", language: "en",
    headings: [], words: 3, text: "Rings", forms: 0, canonical: null,
    hreflang: [], dates: [], posts: [], wall, links: [] } }] }) as never,
look: async () => ({ ok: true as const, looked: { facts: {},
  pictures: [{ ref: "look/a.jpg" }] } }) as never });

async function rig(wall = false) {
  const r = await t9Rig({});
  const d = { ports: { ...r.ports, site: siteOf(wall) },
    search: async () => ({ ok: true as const, micros: 1,
      results: [{ title: "C", address: URL_ },
        { title: "G", address: INSTA }] }) } as never;
  return { d, browser: (turns: object[]) =>
    marketingChatBrowser(d, state(turns)) };
}

describe("a name is enough, confirmed by the client", () => {
  it("records the page shown once the client has said yes", () => {
    const r = scope(SHOWN, SENT);
    expect(r.problems).toEqual([]);
    expect(r.value).toEqual([{ ...EX, confirmedBy: "2" }]);
  });

  it("records nothing the client did not type or confirm", () => {
    expect(scope([c("I love Cartier")], SENT).problems.join())
      .toContain("show");
    expect(scope(SHOWN, { ...SENT, named: "Bulgari" }).value).toEqual([]);
  });

  it.each([["no answer read", undefined],
    ["a no", { confirmed: false, words: "yes" }],
    ["words the client never wrote", { confirmed: true, words: "oui" }]])(
    "opens nothing on %s", (_l, confirm) => {
      expect(scope(SHOWN, { ...EX, confirm }).value).toEqual([]);
    });

  it("stores a record of a name and what they like, nothing else", () => {
    const only = { named: "Cartier", like: "the calm" };
    expect(MarketingBenchmark.parse(only)).toEqual(only);
  });

  it("keeps the name alone while the page is not confirmed", () => {
    const r = scope([c("I love Cartier")],
      { named: "Cartier", like: "the calm" });
    expect(r.problems).toEqual([]);
    expect(r.value).toEqual([{ named: "Cartier", like: "the calm" }]);
  });

  it("caps neither how many nor the words", () => {
    const many = Array.from({ length: 7 }, (_, i) =>
      ({ url: `https://s${i}.example/`, like: "x".repeat(900) }));
    const r = marketingScopeBenchmarks(state([c(many.map((m) => m.url)
      .join(" "))]), { say: "ok", benchmarks: many } as never, true);
    expect(r.problems).toEqual([]);
    expect(r.value).toHaveLength(7);
    expect(r.value[6]!.like).toHaveLength(900);
  });
});

describe("each example is opened before it is recorded", () => {
  const fault = (d: never, b: object) => marketingExampleFault(d,
    state(SHOWN), { say: "ok", benchmarks: [b] } as never);

  it("goes back until read, then wants what was seen", async () => {
    const { d, browser } = await rig();
    expect(await fault(d, EX)).toContain("open");
    await browser(SHOWN).search("Cartier jewellery");
    await browser(SHOWN).open(URL_);
    expect(await fault(d, { ...EX, saw: undefined })).toContain("saw");
    expect(await fault(d, EX)).toBeNull();
  });

  it("takes the client's words for a page that refused", async () => {
    const { d, browser } = await rig(true);
    await browser(SHOWN).search("Cartier jewellery");
    await browser(SHOWN).open(URL_);
    expect(await fault(d, EX)).toContain("did not see");
    expect(await fault(d, { ...EX, saw: undefined })).toBeNull();
    const kept = await marketingExamplesFilled(d, state(SHOWN,
      [{ ...EX, saw: undefined }]));
    expect(kept.benchmarks[0]!.refused).toContain("sign-in");
  });

  it("keeps the day and the pictures of what was seen", async () => {
    const { d, browser } = await rig();
    await browser(SHOWN).search("Cartier jewellery");
    await browser(SHOWN).look(URL_, "desktop" as never);
    const kept = await marketingExamplesFilled(d, state(SHOWN, [EX]));
    expect(kept.benchmarks[0]).toMatchObject({ pictures: ["look/a.jpg"],
      day: expect.stringMatching(/^\d{4}-\d\d-\d\d$/) });
  });

  it("opens an account the client wrote as @name", async () => {
    const { browser } = await rig();
    const t = [c("I like @goldhouse.")];
    expect((await browser(t).open(INSTA)).text)
      .not.toContain("not opened");
  });

  it("opens a named business's account only on a yes", async () => {
    const { browser } = await rig();
    const before = [c("follow Gold House")];
    await browser(before).search("Gold House Dubai");
    const shown = [...before, a(`Is it ${INSTA} ?`), c("yes, that one")];
    const open = async (yes?: typeof YES_) =>
      (await browser(shown).open(INSTA, 1, yes)).text;
    expect(await open()).toContain("not opened");
    expect(await open({ confirmed: false, words: "that one" }))
      .toContain("not opened");
    expect(await open({ confirmed: true, words: "that one" }))
      .not.toContain("not opened");
  });
});
