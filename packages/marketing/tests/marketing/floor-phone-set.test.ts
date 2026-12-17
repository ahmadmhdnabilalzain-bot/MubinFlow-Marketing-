// The phone as a person scrolls it (floor judge, LEDGER 4nt): ours and
// every reference are given the same ordered set, named the same way,
// and the brief says so; a set given to one side only is refused.
import { describe, expect, it } from "vitest";
import { marketingReferencesOf } from "@payroll/contract";
import {
  MARKETING_PHONE_SET_NOTE, marketingPhoneSetFair,
  marketingPhoneSetFiles, marketingPhoneSetLine,
  marketingVisualJudge, type MarketingLiveInput, type MarketingPhoneSet,
} from "../../src/marketing";
import { evidenceOf } from "./floor-kit";

const KIND = "page" as const;
const ids = marketingReferencesOf(KIND).map((r) => r.id);
const f = (n: string) => ({ name: n, bytes: new Uint8Array([1]) });
const set = (tag: string): MarketingPhoneSet => ({ parts: [
  { kind: "viewport", label: "screen 1 of 2", file: f(`${tag}1.png`) },
  { kind: "viewport", label: "screen 2 of 2", file: f(`${tag}2.png`) },
  { kind: "strip", label: "Tiers", file: f(`${tag}3.png`) },
  { kind: "fold", label: "Receipt", file: f(`${tag}4.png`) }] });

describe("the files of a set", () => {
  it("are named by candidate, in the order a person meets them", () => {
    const names = marketingPhoneSetFiles("B", set("x")).map((x) => x.name);
    expect(names).toEqual(["B-p01-viewport.png", "B-p02-viewport.png",
      "B-p03-strip.png", "B-p04-fold.png"]);
    expect(marketingPhoneSetLine("B", set("x"))).toContain(
      "B-p03-strip.png (strip: Tiers)");
  });
});

describe("a set is given to every side or to none", () => {
  const all = Object.fromEntries(ids.map((id) => [id, set(id)]));
  it("is on when ours and every reference have one, off when none", () => {
    expect(marketingPhoneSetFair(set("o"), all, ids)).toBe(true);
    expect(marketingPhoneSetFair(null, {}, ids)).toBe(false);
  });
  it("refuses ours with a set and a reference without", () => {
    const some = { ...all, [ids[1]!]: null };
    expect(() => marketingPhoneSetFair(set("o"), some, ids))
      .toThrow(new RegExp(`but not to ${ids[1]}`));
  });
  it("refuses a reference with a set and ours without", () => {
    expect(() => marketingPhoneSetFair(null, all, ids))
      .toThrow(/but not to ours/);
  });
});

/** A seat that keeps the files and the brief of every call. */
function seat(calls: { task: string; files: string[] }[]) {
  return { shuffle: <T,>(x: T[]) => [...x],
    now: () => "2026-12-17T09:00:00.000Z",
    judge: async ({ task, files }: { task: string;
      files: { name: string }[] }) => {
      calls.push({ task, files: files.map((x) => x.name) });
      const live = /"(motion|phone)": n\}/.exec(task);
      const row = (n: number) => live ? { [live[1] as string]: n }
        : { type: n, colour: n, layout: n, imagery: n, clarity: n,
          navigation: n, originality: n, copy: n, icons: n, texture: n,
          forms: n, arabic: n };
      const out = Object.fromEntries(["A", "B", "C", "D"].map((l, k) =>
        [l, row(k === 0 ? 9 : 6)]));
      return { text: JSON.stringify(out), costUsd: 0.1, model: "claude-t" };
    } };
}
const calm = { fps: 30, frames: 300, pops: 0, deadStops: 0, stepping: 0,
  firstMoveS: 0.4, moveShare: 0.5 };
const wide = (w: number) => ({ width: w, overflow: false, targets: 10,
  smallTargets: 0, minFontPx: 13, bodyFontPx: 16, headline: true,
  action: true });
const each = <T,>(v: (id: string) => T) => Object.fromEntries(
  ids.map((id) => [id, v(id)]));
const live = (ours: MarketingPhoneSet | undefined,
  refs: (id: string) => MarketingPhoneSet | undefined):
  MarketingLiveInput => ({
  motion: { ours: { facts: calm, files: [f("m.png")] },
    refs: each(() => ({ facts: calm, files: [f("m.png")] })) },
  interaction: { ours: { hover: true, focus: true, menu: true,
    transitions: 4 }, refs: each(() => ({ hover: true, focus: true,
    menu: true, transitions: 4 })) },
  speed: { ours: { loadMs: null, lcpMs: 900, kb: 380, cls: 0 },
    refs: each(() => ({ loadMs: null, lcpMs: 1000, kb: 400, cls: 0 })) },
  phone: { ours: { facts: { widths: [wide(390), wide(360)] },
    files: [f("first.png")], ...(ours ? { set: ours } : {}) },
  refs: each((id) => { const r = refs(id);
    return { facts: null, files: [f("first.png")],
      ...(r ? { set: r } : {}) }; }) } });

async function run(l: MarketingLiveInput) {
  const calls: { task: string; files: string[] }[] = [];
  const v = await marketingVisualJudge(seat(calls), { kind: KIND,
    subject: "p", version: "1", ours: [f("o.png")],
    pictures: Object.fromEntries(ids.map((id) => [id, [f("a.png")]])),
    evidence: evidenceOf(KIND), live: l });
  return { v, calls };
}

describe("the judge takes the set in order and says so", () => {
  it("gives ours and each reference the same shape of set", async () => {
    const { calls } = await run(live(set("o"), (id) => set(id)));
    const phone = calls.filter((c) => /"phone": n\}/.test(c.task));
    expect(phone.length).toBeGreaterThan(0);
    for (const c of phone) {
      expect(c.task).toContain("ordered set of pictures");
      expect(c.task).toContain(MARKETING_PHONE_SET_NOTE);
      expect(c.task).toContain("in scroll order");
      const by = (l: string) => c.files.filter((n) => n.startsWith(`${l}-`));
      const shape = (l: string) => by(l).map((n) => n.replace(/^[A-D]-/, ""));
      const letters = [...new Set(c.files.map((n) => n[0]))];
      for (const l of letters) {
        expect(shape(l!)).toEqual(["p01-viewport.png", "p02-viewport.png",
          "p03-strip.png", "p04-fold.png"]);
      }
    }
  });
  it("shows the still judge each piece's set after its pictures",
    async () => {
      const { calls } = await run(live(set("o"), (id) => set(id)));
      const still = calls.filter((c) => !/"(motion|phone)": n\}/.test(
        c.task));
      expect(still.length).toBeGreaterThan(0);
      for (const c of still) {
        expect(c.task).toContain(MARKETING_PHONE_SET_NOTE);
        expect(c.task).toContain("named -pNN- are that set");
        expect(c.files.slice(0, 2).map((n) => n.slice(2))).toEqual([
          "1.png", "p01-viewport.png"]);
      }
    });
  it("leaves the judge unchanged where no set is given", async () => {
    const { calls } = await run(live(undefined, () => undefined));
    for (const c of calls) {
      expect(c.task).not.toContain("ordered set");
      expect(c.task).not.toContain(MARKETING_PHONE_SET_NOTE);
      expect(c.files.some((n) => /-p\d\d-/.test(n))).toBe(false);
    }
  });
  it("refuses ours with a set when one reference has none", async () => {
    await expect(run(live(set("o"), (id) => id === ids[0] ? undefined
      : set(id)))).rejects.toThrow(/but not to/);
  });
  it("refuses the references with sets when ours has none", async () => {
    await expect(run(live(undefined, (id) => set(id))))
      .rejects.toThrow(/but not to ours/);
  });
});
