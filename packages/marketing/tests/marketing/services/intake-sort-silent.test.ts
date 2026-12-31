// A sorter that is silent, refuses our key or is held gives no answer:
// nothing is made of it where the notes can be asked again.
import { describe, expect, it } from "vitest";
import {
  marketingScriptedSorter, marketingSortNotes,
} from "../../../src/marketing";
import { rig } from "./intake-kit";

const NOTES = "We want more bookings from Dubai families.";
const clear = async () => true;
const faults: [string, object][] = [
  ["silent", { noAnswer: true }],
  ["refusing our key", { account: true }],
  ["held", { held: "x" }],
];
const broken = (mark: object) => ({ sort: async () => {
  throw Object.assign(new Error("no seat"), mark);
} });

describe("a sorter that gives no answer", () => {
  it.each(faults)("is thrown on, %s", async (_n, mark) => {
    await expect(marketingSortNotes({ sorter: broken(mark),
      screen: clear }, "c", NOTES)).rejects.toMatchObject(mark);
  });
  it("is silent when it answers past its time", async () => {
    await expect(marketingSortNotes({ sorter: { sort: () =>
      new Promise<never>(() => {}) }, screen: clear, timeoutMs: 5 },
    "c", NOTES)).rejects.toMatchObject({ noAnswer: true });
  });
  it.each(faults)("leaves the notes unsorted, %s", async (_n, mark) => {
    const r = await rig({ sorter: broken(mark), screen: clear });
    await r.intake.saveDetails({ session: r.owner, client: r.client,
      notesData: NOTES });
    const done: any = await r.intake.sortNotes(
      { session: r.owner, client: r.client });
    expect(done.ok).toBe(false);
    const [rec] = await r.list(r.client, "intake");
    expect(rec.notesData).toBe(NOTES);
    expect(rec.sorted).toBeUndefined();
  });
  it.each(faults)("still keeps a paper, held, %s", async (_n, mark) => {
    const r = await rig({ sorter: broken(mark), screen: clear,
      maxText: 20 });
    const ref = await r.put("A long line of the paper. ".repeat(5));
    const got: any = await r.intake.attach({ session: r.owner,
      client: r.client, files: [{ purpose: "other", ref }] });
    expect(got.ok).toBe(true);
    const [rec] = await r.list(r.client, "intake");
    const { parts } = rec.reads[0];
    expect(parts.length).toBeGreaterThan(0);
    expect(parts.filter((p: any) => !p.held)).toEqual([]);
  });
  it("answers as before for any other fault", async () => {
    const s = marketingScriptedSorter(() => "fact");
    s.down = true;
    const out = await marketingSortNotes({ sorter: s, screen: clear },
      "c", NOTES);
    expect(out[0]).toMatchObject({ kind: "claim", held: true });
  });
});
