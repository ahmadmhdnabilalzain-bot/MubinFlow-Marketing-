// A return with the client's note changes the words (LEDGER 4er), with a
// stand-in writer and reader: no model is asked.
import { describe, expect, it } from "vitest";
import { searchRevise, type SearchAsk } from "../src/search-revise";
import { arabicUnshown, type ChangeSet } from "../src/search-set";

const set: ChangeSet = { site: "https://cafe.example", at: "t",
  arabicShown: false, languages: ["en"], items: [{ id: "title-missing",
    section: "technical", level: "high", owner: "web", count: 1,
    title: { en: "Add a page title", ar: "Add a page title" },
    fix: { en: "Give each page a title.", ar: "Give each page a title." },
    evidence: [{ url: "https://cafe.example/" }] }] };
const lines = (title: string) => JSON.stringify({ lines: [{
  id: "title-missing", title: { en: title }, fix: { en: "Name the cafe "
    + "and its area in each page title." } }] });

function rig(write: string[], read: boolean[]) {
  const roles: string[] = [];
  const ask: SearchAsk = async (a) => {
    roles.push(a.role);
    return a.role === "quality-reviewer"
      ? JSON.stringify({ ok: read.shift() ?? false, why: "still vague" })
      : write.shift() ?? "nothing";
  };
  return { roles, run: () => searchRevise(ask)(set, ["say where we are"]) };
}

describe("a returned change set is rewritten from the note", () => {
  it("changes the words and keeps the id and the evidence", async () => {
    const got = await rig([lines("Say where the cafe is")], [true]).run();
    expect(got.items[0]!.title.en).toBe("Say where the cafe is");
    expect(got.items[0]!.evidence).toEqual(set.items[0]!.evidence);
  });
  it("holds an Arabic client's set, never English in its place",
    async () => {
      const ask: SearchAsk = async (a) => a.role === "quality-reviewer"
        ? '{"ok":true}' : lines("Say where the cafe is");
      const got = await searchRevise(ask)({ ...set, arabicShown: true,
        languages: ["en", "ar"] }, ["say where we are"]);
      expect(arabicUnshown(got)).toBe(true);
      expect(arabicUnshown(set)).toBe(false);
    });
  it("tries again when the fresh read refuses", async () => {
    const r = rig([lines("One"), lines("Two")], [false, true]);
    expect((await r.run()).items[0]!.title.en).toBe("Two");
  });
  it("goes to the managing director after three, then stops", async () => {
    const r = rig([], []);
    await expect(r.run()).rejects.toThrow("after 3 tries");
    expect(r.roles).toEqual(["seo-specialist", "seo-specialist",
      "seo-specialist", "managing-director"]);
  });
});
