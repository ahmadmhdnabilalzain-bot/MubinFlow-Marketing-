// The study of the client's pages (LEDGER 5dq): before the closing read
// every page they named has a reading or a try that failed, and what was
// understood stands in the brief they read before their yes.
import { describe, expect, it } from "vitest";
import { marketingBriefShown, MARKETING_UNDERSTOOD }
  from "../../../src/marketing";
import { marketingNamedPages }
  from "../../../src/marketing/services/intake-study-gate";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, NEW_FLOOR, READBACK, chatRig,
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
  const rig = await chatRig([() => ({ say: "Hello?" }),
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
      socialPages: { value: "@mimi.cakes on Instagram, info@mimi.ae" },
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
