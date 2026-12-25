// LEDGER 4nz: what a step showed and what was picked is kept, added to
// and never changed or removed, through the store.
import { describe, expect, it } from "vitest";
import {
  marketingKeepShownOptions, marketingMemoryStore,
  marketingShownByDocument, marketingShownOptionsOf,
  marketingEverShown, marketingTierChoice,
} from "../../../src/marketing";

const AT = "2026-12-17T09:00:00.000Z";
const CLIENT = "client-x";
const ORDER = "C-0001-J001";

const open = () => marketingMemoryStore();

describe("a showing is kept once, with the pick", () => {
  it("keeps the options shown and the one picked", async () => {
    const store = open();
    const w = await marketingKeepShownOptions(store, CLIENT, { order: ORDER,
      step: "website-concept-pictures", shown: ["a", "b", "c"],
      picked: "b" }, AT);
    expect(w.ok).toBe(true);
    const got = await marketingShownOptionsOf(store, CLIENT, ORDER);
    expect(got.ok && got.records).toEqual([{ client: CLIENT, order: ORDER,
      step: "website-concept-pictures", shown: ["a", "b", "c"],
      picked: "b", at: AT }]);
  });
  it("files the same showing once and a later one beside it", async () => {
    const store = open();
    const i = { order: ORDER, step: "logo-routes", shown: ["x", "y"],
      picked: null };
    await marketingKeepShownOptions(store, CLIENT, i, AT);
    await marketingKeepShownOptions(store, CLIENT, i, AT);
    await marketingKeepShownOptions(store, CLIENT, { ...i, picked: "y" },
      AT);
    const got = await marketingShownOptionsOf(store, CLIENT, ORDER);
    expect(got.ok && got.records.map((r) => r.picked).sort())
      .toEqual([null, "y"]);
  });
  it("never changes or removes a record", async () => {
    const store = open();
    await marketingKeepShownOptions(store, CLIENT, { order: ORDER,
      step: "logo-routes", shown: ["x", "y"], picked: "x" }, AT);
    const l = await store.list(CLIENT, "shown-options");
    if (!l.ok) throw new Error(l.message);
    const row = l.records[0]!;
    const r = await store.replace(CLIENT, "shown-options", row.record,
      row.version);
    const d = await store.remove(CLIENT, "shown-options",
      "any", row.version);
    expect(r).toMatchObject({ ok: false, code: "create-only" });
    expect(d.ok).toBe(false);
    const after = await store.list(CLIENT, "shown-options");
    expect(after.ok && after.records.length).toBe(1);
  });
  it("refuses a pick that was not shown, and a repeat", async () => {
    const bad = (shown: string[], picked: string | null) =>
      marketingKeepShownOptions({} as never, CLIENT, { order: ORDER,
        step: "logo-routes", shown, picked }, AT);
    await expect(bad(["a"], "z")).rejects.toThrow("pick is one of");
    await expect(bad(["a", "a"], null)).rejects.toThrow("shown once");
    await expect(bad([], null)).rejects.toThrow("not valid");
  });
  it("keeps another client's showings apart", async () => {
    const store = open();
    await marketingKeepShownOptions(store, CLIENT, { order: ORDER,
      step: "logo-routes", shown: ["x", "y"], picked: null }, AT);
    const got = await marketingShownOptionsOf(store, "other-client",
      ORDER);
    expect(got.ok && got.records).toEqual([]);
  });
});

describe("what each document shows", () => {
  it("concepts: every one not rejected, dropped ones too", () => {
    const body = { landingConcepts: [{ id: "a", status: "approved" },
      { id: "b", status: "dropped" }, { id: "c", status: "rejected" }] };
    expect(marketingShownByDocument("website-concept", body, ORDER))
      .toEqual({ order: ORDER, step: "website-concept",
        shown: ["a", "b"], picked: null });
  });
  it("pictures: the shortlist else all, and the pick", () => {
    const pictures = [{ concept: "a" }, { concept: "b" }, { concept: "c" }];
    expect(marketingShownByDocument("website-concept-pictures",
      { pictures, shortlist: ["a", "c"], clientPick: { pick: "c" } },
      ORDER)).toMatchObject({ shown: ["a", "c"], picked: "c" });
    expect(marketingShownByDocument("website-concept-pictures",
      { pictures }, ORDER)).toMatchObject({ shown: ["a", "b", "c"],
      picked: null });
  });
  it("logo routes: the two shown, the three built, the chosen", () => {
    expect(marketingShownByDocument("logo-routes", {
      routes: [{ name: "r1" }, { name: "r2" }],
      built: { names: ["r1", "r2", "r3"] }, choice: { chosen: "r2" },
    }, ORDER)).toMatchObject({ shown: ["r1", "r2", "r3"], picked: "r2" });
  });
  it("motion: the three choices, and the one taken", () => {
    expect(marketingShownByDocument("website-motion-choice",
      { choice: { motion: "made-3d" } }, ORDER)).toMatchObject({
      shown: ["live-3d", "film", "made-3d"], picked: "made-3d" });
  });
  it("a document that shows nothing shows no options", () => {
    expect(marketingShownByDocument("seo-audit", {}, ORDER)).toBeNull();
    expect(marketingShownByDocument("website-concept",
      { landingConcepts: [] }, ORDER)).toBeNull();
  });
  it("a tier choice adds none, and everything ever shown adds up", () => {
    const c = marketingTierChoice(ORDER, ["lean", "standard"], "lean");
    expect(c.shown).toEqual(["lean", "standard", "none"]);
    const rows = [{ shown: ["a", "b"] }, { shown: ["b", "c"] }];
    expect(marketingEverShown(rows as never)).toEqual(["a", "b", "c"]);
  });
});
