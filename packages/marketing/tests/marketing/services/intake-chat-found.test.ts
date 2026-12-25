// What the agent read fills lines of the list, shown to the client and
// closed only on their yes (LEDGER 5dq).
import { describe, expect, it, vi } from "vitest";
import { marketingChatBrowser, marketingTurnFault }
  from "../../../src/marketing/services/intake-chat-web";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import {
  marketingIntakeOpen, marketingLinesMissing,
} from "../../../src/marketing/services/intake-lines";
import { marketingBrowseCount }
  from "../../../src/marketing/services/intake-chat-figures";
import { t9Rig } from "./t9-kit";

const SITE = "https://dune-bakery.example/";
const AT = "2026-12-25T10:00:00.000Z";
const SERVICES = ["website", "logo-identity", "organic-social",
  "paid-social", "paid-search", "search-optimisation"] as const;
const state = (over: object = {}) => ({ client: "demo-bakery",
  order: "o1", service: "website", floor: {}, benchmarks: [],
  turns: [{ from: "client", at: AT, text: `We are Dune, ${SITE}` }],
  ...over }) as never as Parameters<typeof marketingFloorOf>[0];
const FOUND = { field: "pages", value: "Home, Menu and Contact",
  from: [SITE] };
const turn = (found: object[], say = "Your pages: Home, Menu and "
  + "Contact. Is that right?") => ({ say, found }) as never;

const siteOf = () => ({ read: async (_c: string,
  q: { addresses: readonly string[] }) => ({ ok: true as const,
  reads: [{ address: q.addresses[0]!, read: { address: q.addresses[0]!,
    status: 200, title: "Dune", description: "", language: "en",
    headings: [], words: 3, text: "Home Menu Contact", forms: 0,
    canonical: null, hreflang: [], dates: [], posts: [], wall: false,
    links: [] } }] }) as never });

describe("a line filled from reading", () => {
  it("is kept as read, with where and when, and stays open", () => {
    const r = marketingFloorOf(state(), turn([FOUND]), AT);
    expect(r.problems).toEqual([]);
    expect(r.floor["pages"]).toEqual({ value: FOUND.value, at: AT });
    expect(r.prefilled["pages"]).toBe("read");
    expect(r.readFrom["pages"]).toEqual({ from: [SITE],
      day: "2026-12-25" });
    const st = state({ floor: r.floor, prefilled: r.prefilled });
    expect(marketingIntakeOpen(st as never)).toContain("pages");
  });

  it("never overrides what the client said", () => {
    const held = state({ floor: { pages: { value: "One page", at: AT,
      said: "0" } } });
    const r = marketingFloorOf(held, turn([FOUND]), AT);
    expect(r.floor["pages"]!.value).toBe("One page");
    expect(r.prefilled["pages"]).toBeUndefined();
  });

  it("is refused if not shown, if two places differ, or if only the "
    + "client can know it", () => {
    const of = (f: object[], say?: string) =>
      marketingFloorOf(state(), turn(f, say), AT).problems.join(" ");
    expect(of([FOUND], "All good.")).toContain("show");
    expect(of([FOUND, { ...FOUND, value: "Only Home" }]))
      .toContain("differ");
    expect(of([{ field: "goal", value: "Home, Menu and Contact",
      from: [SITE] }])).toContain("only the client");
    expect(of([{ ...FOUND, from: [] }])).toContain("where");
  });

  it("goes back when its page was never read", async () => {
    const r = await t9Rig({});
    const ports = { ...r.ports, site: siteOf() };
    const d = { ports: ports as never } as never;
    const t = { say: "Is this right?", found: [FOUND] };
    expect(await marketingTurnFault(d, state(), t)).toContain("not read");
    await marketingChatBrowser(d, state()).open(SITE);
    expect(await marketingTurnFault(d, state(), t)).toBeNull();
    expect((await marketingBrowseCount(r.ports, "demo-bakery", "o1"))
      .reads).toBe(1);
  });
});

// "I checked your site": the words are not read, the declared data is
const AR = "\u0631\u0627\u062c\u0639\u062a dune-bakery.example "
  + "\u0648\u0647\u0648 \u062c\u064a\u062f";

describe("what a reply says was seen", () => {
  const rig = async () => {
    const r = await t9Rig({});
    const d = { ports: { ...r.ports, site: siteOf() } } as never;
    return { d, fault: (t: object) =>
      marketingTurnFault(d, state(), t as never) };
  };

  it.each([["Arabic", AR], ["English", "dune-bakery.example looks good."]])(
    "goes back in %s when an address is not declared", async (_l, say) => {
      const { fault } = await rig();
      expect(await fault({ say })).toContain("`checked`");
    });

  it("is held against the readings, not the words", async () => {
    const { d, fault } = await rig();
    const t = { say: AR, checked: [SITE] };
    expect(await fault(t)).toContain("not read");
    expect(await fault({ say: AR, mentioned: [SITE] })).toBeNull();
    await marketingChatBrowser(d, state()).open(SITE);
    expect(await fault(t)).toBeNull();
  });
});

describe("a long read", () => {
  it("gives signs of life until it ends", async () => {
    vi.useFakeTimers();
    try {
      const r = await t9Rig({});
      let done!: () => void;
      const held = new Promise<void>((ok) => { done = ok; });
      const site = siteOf();
      const step = vi.fn();
      const d = { step, ports: { ...r.ports, site: { read: async (
        c: string, q: { addresses: readonly string[] }) => {
        await held;
        return site.read(c, q);
      } } } } as never;
      const open = marketingChatBrowser(d, state()).open(SITE);
      // well past the desk's three minutes of silence
      await vi.advanceTimersByTimeAsync(240_000);
      expect(step.mock.calls.length).toBeGreaterThanOrEqual(8);
      done();
      await open;
      const after = step.mock.calls.length;
      await vi.advanceTimersByTimeAsync(120_000);
      expect(step.mock.calls.length).toBe(after);
    } finally { vi.useRealTimers(); }
  });
});

describe("a new company with nothing online", () => {
  it.each(SERVICES)("%s: every line is left to the talk", (service) => {
    const st = state({ service, floor: { site: { value: "none", at: AT,
      said: "0" } } });
    const missing = marketingLinesMissing(st as never);
    expect(missing.length).toBeGreaterThan(5);
    expect(marketingIntakeOpen(st as never))
      .toEqual(expect.arrayContaining([...missing, "references",
        "assets", "deliverables"]));
  });

  it("files a page the client likes as another's", async () => {
    const liked = "https://liked.example/";
    const r = await t9Rig({});
    const ports = { ...r.ports, site: siteOf() };
    const st = state({ floor: { site: { value: "none", at: AT } },
      turns: [{ from: "client", at: AT, text: `I like ${liked}` }] });
    await marketingChatBrowser({ ports } as never, st).open(liked);
    const l = await r.ports.store.list("demo-bakery", "site-reading");
    expect(l.ok && l.records.map((x) => x.record.other)).toEqual([true]);
  });
});
