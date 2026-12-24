// LEDGER 4vy, 4rw, 4kg: a delivered search order reaches the fix door.
// The connector is the real one over a local WordPress that keeps its
// pages in memory; the copywriter seat's answer is the one stand-in.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CLIENT, rec, rig,
} from "../../connect-wordpress/tests/kit";
import { memoryFixLog, applyFix, approveFix }
  from "../../worker-service/src/search-fixes";
import { changeSetOf, type FindingIn }
  from "../../worker-service/src/search-set";
import { newOrder } from "../../worker-service/src/search-order";
import {
  fixDoor, proposeForOrder, searchDoors, shownLines, wishesOf, wordsOf,
  type Ask,
} from "../src";

const SITE = "https://demo.example/";
const ev = (p: string) => ({ url: `${SITE}${p}` });
const f = (id: string, level: FindingIn["level"], p: string[]):
FindingIn => ({ id, level, owner: "seo-specialist", count: p.length,
  evidence: p.map(ev) });
const set = () => changeSetOf(SITE, "2026-12-21", [
  f("title-missing", "high", ["p1/", "gone/"]),
  f("desc-missing", "medium", ["p1/"]), f("h1-missing", "medium", ["p2/"]),
  f("redirect-chain", "medium", ["p2/"])], undefined, ["en", "ar"]);
const order = (delivered = true) => ({ ...newOrder("S-9", CLIENT, SITE,
  false, undefined, ["en", "ar"]), set: set(),
    done: delivered ? ["handover"] : [] });
const ask: Ask = async (a) => (JSON.parse(a.task).now === "About us"
  ? "Demo Bakery | Fresh bread in Dubai" : "A line of words");
async function door() {
  const r = await rig();
  const fix = fixDoor({ wp: r.wp as never, log: memoryFixLog(),
    now: () => "2026-12-21T08:00:00.000Z", id: () => "fix-1" });
  return { r, fix };
}

describe("the new words", () => {
  it("are one plain line within the length, or refused", () => {
    expect(wordsOf("  A title ", 60)).toBe("A title");
    for (const bad of ["", "x".repeat(61), 'say "hi"', "a\nb"]) {
      expect(() => wordsOf(bad, 60)).toThrow(/not one plain line/);
    }
  });
});

describe("the wishes of a delivered order", () => {
  it("cover only fixable findings on pages the connector shows",
    async () => {
      const pages = [{ id: 1, link: `${SITE}p1/`, title: "About us" },
        { id: 2, link: `${SITE}p2`, title: "Contact" }];
      const w = await wishesOf({ ask, pages, order: order() as never });
      expect(w.wants.map((x) => [x.kind, x.id, x.finding])).toEqual([
        ["title", 1, "title-missing"], ["meta-description", 1,
          "desc-missing"]]);
      expect(w.left).toEqual(["title-missing: https://demo.example/gone/"]);
    });
});

describe("a delivered order reaches the fix door", () => {
  it("is refused before delivery and when nothing is fixable alone",
    async () => {
      const x = await door();
      const no = await proposeForOrder({ fix: x.fix, read: x.r.wp as never,
        ask, order: order(false) as never });
      expect(no).toMatchObject({ ok: false, code: "not-delivered" });
      const o = order();
      o.set = { ...o.set, items: o.set.items.filter((i) =>
        i.id === "redirect-chain") };
      const none = await proposeForOrder({ fix: x.fix,
        read: x.r.wp as never, ask, order: o as never });
      expect(none).toMatchObject({ ok: false, code: "nothing-to-fix" });
      expect(x.r.fake.log.filter((l) => l.method === "POST")).toHaveLength(0);
    });
  it("shows the diff in the client's language, then applies it only "
    + "after their yes", async () => {
    const x = await door();
    x.r.fake.db.set("page:1", rec(1, { link: `${SITE}p1/` }));
    const p = await proposeForOrder({ fix: x.fix, read: x.r.wp as never,
      ask, order: order() as never });
    if (!p.ok) throw new Error(p.message);
    expect(p.shown.map((s) => s.finding)).toEqual(["title-missing",
      "desc-missing"]);
    const ar = shownLines(p.shown, "ar");
    expect(ar[0]).toMatch(/^صفحات بلا عنوان /);
    expect(ar[0]).not.toMatch(/Pages with no title/);
    expect(shownLines(p.shown, "en")[0]).toMatch(/^Pages with no title /);
    expect(x.r.fake.log.filter((l) => l.method === "POST")).toHaveLength(0);
    const no = await applyFix(x.fix, CLIENT, p.fix);
    expect(no).toMatchObject({ ok: false, code: "not-approved" });
    const yes = await approveFix(x.fix, CLIENT, p.fix, "Client owner");
    if (!yes.ok) throw new Error(yes.message);
    const done = await applyFix(x.fix, CLIENT, yes.fix);
    expect(done).toMatchObject({ ok: true, done: true });
    expect(x.r.fake.db.get("page:1")!.title.raw)
      .toBe("Demo Bakery | Fresh bread in Dubai");
  });
});

// the order's own door (5cm): the chain wire is built by searchDoors, so
// a loose one lets the planted case through
const STRATEGY = { objective: "they visit", pillars: [{ pillar: "Fresh",
  purpose: "bread goes stale", proofSources: ["none"], formats: ["title"],
  topics: ["dawn"], constraints: ["none"] }],
notMaking: [{ item: "generic lines", reason: "fit any bakery" }],
rivals: { allShow: ["shelves"], weDoNot: "the oven" }, plain: {} };

async function proposed(anyFirm: boolean, judged = true) {
  const x = await door();
  x.r.fake.db.set("page:1", rec(1, { link: `${SITE}p1/` }));
  const seen: string[] = [];
  const writer: Ask = async (a) => {
    seen.push(a.task);
    if (a.task.includes("file a short strategy")) {
      return JSON.stringify(STRATEGY);
    }
    return "A line of words";
  };
  const fixes = searchDoors({ ask: writer, out: fs.mkdtempSync(
    path.join(os.tmpdir(), "search-chain-")),
  wordpress: async () => ({ wp: x.r.wp as never }),
  ...(judged ? { judge: async () => JSON.stringify({ follows: true,
    anyFirm, why: anyFirm ? "any bakery" : "" }) } : {}) }).fixes!;
  const tools = (await fixes(CLIENT))!;
  return { seen, run: tools.propose(order() as never) };
}

describe("the chain of a search order's new words", () => {
  it("hands the writer the strategy and shows good words", async () => {
    const x = await proposed(false);
    await expect(x.run).resolves.toMatchObject({ ok: true });
    expect(x.seen.at(-1)).toContain("willNotMake: generic lines");
  });
  it("planted: words any bakery could carry are not shown", async () => {
    const x = await proposed(true);
    await expect(x.run).rejects.toThrow(/any business of the trade/);
  });
  it("planted: with no judge nothing is proposed", async () => {
    const x = await proposed(false, false);
    await expect(x.run).rejects.toThrow(/no fix without a judge/);
  });
});
