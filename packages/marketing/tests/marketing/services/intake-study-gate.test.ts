// The study of the client's pages (LEDGER 5dq): before the closing read
// every page they named has a reading or a try that failed, and what was
// understood stands in the brief they read before their yes.
import { afterEach, describe, expect, it, vi } from "vitest";
import { MarketingIntakeChatState } from "@payroll/contract";
import { marketingBriefShown, MARKETING_UNDERSTOOD }
  from "../../../src/marketing";
import { marketingBrowser }
  from "../../../src/marketing/services/intake-chat-browse";
import { marketingNamedPages, marketingStudyFault }
  from "../../../src/marketing/services/intake-study-gate";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, NEW_FLOOR, READBACK, heldRig,
} from "./intake-chat-kit";
import { PROFILES } from "../site-world";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const PAGE = PROFILES.instagram;
const NONE = "https://nothing-here.example/us";
const floor = (pages: string) => NEW_FLOOR.map((f) =>
  f.field === "socialPages" ? { field: f.field, value: pages } : f);
const understood = (page: string) => ({ heading: MARKETING_UNDERSTOOD,
  text: `${page}: a plain page on a phone and a computer, its last post `
    + "last spring, custom cakes, food sector." });
const ready = (pages: string, brief = BRIEF) => () => ({
  say: `Shall I send this? ${READBACK}`, floor: floor(pages), brief,
  brandSource: BRAND_NONE, ...GUARD, ready: true });

async function run(pages: string, brief = BRIEF) {
  const rig = await heldRig([() => ({ say: "Hello?" }),
    ready(pages, brief)]);
  await rig.chat.start(OPEN);
  await rig.chat.reply(CLIENT, `Everything. ${pages}`);
  const held = await rig.chat.state(CLIENT);
  if (!held.ok) throw new Error(held.message);
  const uses = await rig.r.ports.store.list(CLIENT, "web-use");
  return { st: held.record, seen: rig.seen, reviews: rig.reviews,
    uses: uses.ok ? uses.records.map((r) => r.record) : [] };
}

describe("the pages the client named", () => {
  it("are read from the lines that hold their own pages", () => {
    expect(marketingNamedPages({ study: null, floor: {
      socialPages: { value: "@mimi.cakes on Instagram, info@example.ae" },
      website: { value: "www.mimi.ae and wa.me/971500000000" },
      rivals: { value: "https://rival.ae" } } } as never))
      .toEqual(["https://mimi.ae",
        "https://instagram.com/mimi.cakes"]);
  });
  it("opens one never tried before the closing read, asking the client "
    + "nothing", async () => {
    const r = await run(PAGE, [...BRIEF, understood(PAGE)]);
    expect(r.uses.some((u) => /instagram\.com\/dune\.bakery/.test(u.address)
      && u.refused === undefined)).toBe(true);
    expect(r.seen.some((i) => i.notice?.includes("had not been opened")))
      .toBe(true);
    expect(r.st.notice).toBeUndefined();
    expect(r.st.turns.filter((t) => t.from === "agent")).toHaveLength(2);
  });
  it("holds no order for a page that cannot be opened", async () => {
    const r = await run(NONE);
    expect(r.uses.find((u) => u.address === NONE)?.refused).toBeDefined();
    expect(r.st.ready).toBe(true);
  });
});

describe("what was understood", () => {
  it("is asked of the agent before the closing read passes", async () => {
    const r = await run(PAGE);
    expect(r.st.ready).toBe(false);
    expect(r.reviews).toHaveLength(0);
    expect(r.st.notice).toContain(MARKETING_UNDERSTOOD);
  });
  it("stands in the brief the client reads before their yes", async () => {
    const r = await run(PAGE, [...BRIEF, understood(PAGE)]);
    expect(marketingBriefShown(r.st)).toContain(understood(PAGE).text);
  });
});

/** A chat whose browser fails in the given way. */
async function broken(read: (...a: unknown[]) => Promise<unknown>) {
  const rig = await heldRig([() => ({ say: "Hello?" }),
    ready(PAGE, [...BRIEF, understood(PAGE)])]);
  Object.assign(rig.r.ports.site, { read });
  await rig.chat.start(OPEN);
  return rig;
}
const refusals = async (rig: Awaited<ReturnType<typeof broken>>) => {
  const uses = await rig.r.ports.store.list(CLIENT, "web-use");
  return (uses.ok ? uses.records.map((r) => r.record) : [])
    .filter((u) => /dune\.bakery/.test(u.address));
};

describe("a page the browser cannot bring never stops the chat", () => {
  afterEach(() => { vi.useRealTimers(); });
  const WAYS: [string, () => Promise<unknown>][] = [
    ["throws", () => Promise.reject(new Error("boom"))],
    ["has its paid source down", () => Promise.resolve({ ok: false,
      message: "the source is down" })],
    ["hangs", () => new Promise(() => {})]];
  it.each(WAYS)("when it %s: one try, recorded as failed", async (_n, way) => {
    let tries = 0;
    const rig = await broken((...a: unknown[]) => {
      if (!JSON.stringify(a).includes("dune.bakery")) {
        return Promise.resolve({ ok: false, message: "another page" });
      }
      tries += 1;
      return way();
    });
    vi.useFakeTimers({ toFake: ["setTimeout", "setInterval",
      "clearTimeout", "clearInterval"] });
    const sent = rig.chat.reply(CLIENT, `Everything. ${PAGE}`);
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    const r = await sent;
    expect(r.ok).toBe(true);
    expect(tries).toBe(1);
    const uses = await refusals(rig);
    expect(uses).toHaveLength(1);
    expect(uses[0]!.refused).toBeDefined();
  });
});

describe("a seat that never writes the section", () => {
  it("is tried within the bound, and the chat is held as for any fault",
    async () => {
      const rig = await heldRig([() => ({ say: "Hello?" }), ready(PAGE)]);
      await rig.chat.start(OPEN);
      const before = rig.seen.length;
      const r = await rig.chat.reply(CLIENT, `Everything. ${PAGE}`);
      expect(r.ok).toBe(false);
      expect(rig.seen.length - before).toBeLessThanOrEqual(8);
      const held = await rig.chat.state(CLIENT);
      expect(held.ok && held.record.ready).toBe(false);
      expect(held.ok && held.record.notice).toContain(MARKETING_UNDERSTOOD);
      expect(held.ok && held.record.turns.some((t) => t.from === "client"
        && t.text.includes("Everything"))).toBe(true);
    });
});

describe("in an Arabic chat", () => {
  const AR = "ما فهمناه من صفحاتكم";
  const text = `صفحتكم ${PAGE} بسيطة على الهاتف والحاسوب، آخر منشور `
    + "الربيع الماضي، كيك حسب الطلب، قطاع الأغذية.";
  /** The gate over a chat whose agent answers in Arabic. */
  const gate = async (heading: string, body: string) => {
    const rig = await heldRig([() => ({ say: "Hello?" })]);
    await rig.chat.start(OPEN);
    const st = { client: CLIENT, order: "o-1", study: null,
      floor: { socialPages: { value: PAGE } },
      turns: [{ from: "agent", text: "أهلاً، هذا ما فهمناه عنكم." }],
      brief: { [heading]: body } } as never;
    const ports = rig.r.ports;
    return marketingStudyFault({ ports, client: CLIENT, order: "o-1" }, st,
      marketingBrowser({ ports, client: CLIENT, order: "o-1",
        given: [PAGE] }));
  };
  /** What the second look says, once the page has been opened. */
  const second = async (heading: string, body: string) =>
    (await gate(heading, body))?.replace(/^.*?had not been opened.*?that\. /,
      "");
  it("passes with the Arabic heading and Arabic words", async () => {
    expect(await second(AR, text)).not.toMatch(/still to write|in Arabic/);
  });
  it("is not passed under the English heading", async () => {
    const why = await gate(MARKETING_UNDERSTOOD, understood(PAGE).text);
    expect(why).toContain(AR);
    expect(why).toContain("still to write");
  });
  it("is not passed in English words", async () => {
    expect(await gate(AR, understood(PAGE).text)).toMatch(/in Arabic/);
  });
  it("passes the Arabic checks a reply passes", async () => {
    expect(await gate(AR, text.replace("،", ",")))
      .toMatch(/in Arabic: .*comma/);
  });
});

const named = (socialPages: string) => marketingNamedPages({ study: null,
  floor: { socialPages: { value: socialPages } } } as never);

describe("a profile as the client writes it", () => {
  it.each([
    ["https://www.tiktok.com/@goodtailor", ["tiktok.com/@goodtailor"]],
    ["youtube.com/@goodtailor", ["youtube.com/@goodtailor"]],
    ["threads.net/@gt", ["threads.net/@gt"]],
    ["انستا @good.tailor", ["instagram.com/good.tailor"]],
    ["انستقرام @good.tailor", ["instagram.com/good.tailor"]],
    ["ig: @good.tailor", ["instagram.com/good.tailor"]],
    ["Instagram @a.shop and TikTok @b.shop",
      ["instagram.com/a.shop", "tiktok.com/@b.shop"]],
  ])("%s", (said, pages) => {
    expect(named(said)).toEqual(pages.map((p) => `https://${p}`));
  });
});

describe("many pages", () => {
  const gate = async (floorOf: string, brief: string, open: () =>
    Promise<unknown>) => marketingStudyFault({ ports: (await heldRig(
    [() => ({ say: "Hello?" })])).r.ports, client: CLIENT, order: "o-1" },
  { client: CLIENT, order: "o-1", study: null, turns: [],
    floor: { socialPages: { value: floorOf } },
    brief: { [MARKETING_UNDERSTOOD]: brief } } as never, { open } as never);
  it("are opened together, so dead ones cost one wait", async () => {
    let running = 0;
    let most = 0;
    await gate("a-one.example b-two.example c-three.example", "",
      async () => {
        most = Math.max(most, running += 1);
        await new Promise((done) => setTimeout(done, 20));
        running -= 1;
      });
    expect(most).toBe(3);
  });
});

describe("the study's limits", () => {
  const PAGES = Array.from({ length: 60 }, (_, i) =>
    `page${i}.example`);
  const over = async (floorOf: string, brief: string, open: () =>
    Promise<unknown>, note?: (h: string, t: string) => void) =>
    marketingStudyFault({ ports: (await heldRig([() => ({ say: "Hi?" })]))
      .r.ports, client: CLIENT, order: "o-1" },
    { client: CLIENT, order: "o-1", study: null, turns: [],
      floor: { socialPages: { value: floorOf } },
      brief: { [MARKETING_UNDERSTOOD]: brief } } as never,
    { open } as never, note);
  afterEach(() => { vi.useRealTimers(); });
  it("stops at 60 seconds and says in the brief what it left", async () => {
    const rows: string[] = [];
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let done = false;
    const run = over("slow.example", "", () => new Promise(() => {}),
      (h, t) => rows.push(`${h}: ${t}`)).then((r) => { done = true;
      return r; });
    await vi.advanceTimersByTimeAsync(59_000);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(2_000);
    await run;
    expect(rows).toEqual([
      "Pages we could not open in time: https://slow.example"]);
  });
  it("asks which platform an @name alone is on", async () => {
    expect(await over("@good.tailor", "", async () => {}))
      .toMatch(/ask which platform @good\.tailor is on/);
  });
  it("keeps sixty pages, a line each", () => {
    const brief = { [MARKETING_UNDERSTOOD]: PAGES.map((p) =>
      `${p}: plain on phone and computer, a tailor`).join("\n") };
    expect(brief[MARKETING_UNDERSTOOD]!.length).toBeGreaterThan(2000);
    const state = MarketingIntakeChatState.shape.brief;
    expect(state.safeParse(brief).success).toBe(true);
    expect(state.safeParse({ Other: "x".repeat(2001) }).success)
      .toBe(false);
  });
});
