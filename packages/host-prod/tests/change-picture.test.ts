// A change that asks for another picture: one new picture for each ask,
// passed by its own judge before the one build, or none and one row.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { changeWorld, CHANGE_CLIENT } from "./change-kit";
import { stand, withPicture } from "./change-stand";

const PICTURES = { asks: "pictures", pictures: ["hero.png"] };

const world = async (pick: object, ours = true) => {
  const s = stand();
  s.say.pick = pick;
  const w = await changeWorld(s.makers, s.flow);
  withPicture(w.file, ours);
  await w.ask("I would like a different picture.");
  const run = async (ticks = 3) => {
    for (let i = 0; i < ticks; i += 1) await w.tick();
  };
  const counts = () => [s.n.drawn.length, s.n.pictureJudged,
    s.n.made.length];
  const rows = () => w.held().map((r) => r.matter);
  return { s, w, run, counts, rows };
};

describe("a change that asks for a picture", () => {
  it("buys one, judges it, builds once", async () => {
    const t = await world(PICTURES);
    await t.run();
    expect((await t.w.rounds())[0]!.done).toBe(true);
    expect(t.counts()).toEqual([1, 1, 1]);
    expect(t.s.n.drawn[0]).toContain("a different picture");
    expect(t.rows()).toEqual([]);
    // the same words sent again file no new ask and buy nothing
    await t.w.ask("I would like a different picture.");
    await t.run();
    expect(t.counts()).toEqual([1, 1, 1]);
  }, 90_000);

  it("buys nothing for words only", async () => {
    const t = await world({ asks: "words" });
    await t.run();
    expect(t.counts()).toEqual([0, 0, 1]);
  }, 90_000);

  it.each([
    ["cannot tell", { asks: "unclear" }, true],
    ["a name not on the list", { asks: "pictures",
      pictures: ["x.png"] }, true],
    ["a picture with no record", PICTURES, false],
  ] as const)("%s: no buy, one row, the client told", async (_n, pick,
    ours) => {
    const t = await world(pick, ours);
    await t.run();
    expect(t.counts()).toEqual([0, 0, 0]);
    expect(t.rows()).toEqual(["change-picture/1"]);
    const said = await t.w.h.db.query("select value from host_kv where "
      + "area = 'svc/client-message' and key like '%waiting/change%'");
    expect(said.rows).toHaveLength(1);
    expect(JSON.parse(String(said.rows[0]!.value)).en)
      .toBe("You can ask us about it in your chat.");
  }, 90_000);

  it("refused by its judge: the makes it has, then one row", async () => {
    const t = await world(PICTURES);
    t.s.say.picture = "changes-asked";
    await t.run(8);
    expect(t.s.n.drawn.length).toBe(1);
    expect(t.s.n.made).toHaveLength(0);
    expect(t.rows()).toEqual(["change-picture/1"]);
  }, 90_000);

  it("a silent seat buys nothing and is asked again", async () => {
    const t = await world({});
    await t.run();
    expect(t.counts()).toEqual([0, 0, 0]);
    t.s.say.pick = PICTURES;
    await t.run(45);
    expect((await t.w.rounds())[0]!.done).toBe(true);
    expect(t.counts()).toEqual([1, 1, 1]);
  }, 180_000);

  it.each([
    ["no JSON", { asks: undefined }],
    ["an unknown ask", { asks: "maybe", pictures: ["hero.png"] }],
  ] as const)("unusable (%s), then late: one row, no try burnt, one buy",
    async (_n, pick) => {
      const t = await world(pick);
      await t.run(8);
      expect(t.counts()).toEqual([0, 0, 0]);
      expect(t.rows()).toEqual(["build-review/1"]);
      // the good answer comes long after: nothing was used up meanwhile
      t.s.say.pick = PICTURES;
      await t.run(45);
      expect((await t.w.rounds())[0]!.done).toBe(true);
      expect(t.counts()).toEqual([1, 1, 1]);
      expect(t.rows()).toEqual([]);
    }, 180_000);

  it("go on, on a refused picture: one more buy", async () => {
    const t = await world(PICTURES);
    t.s.say.picture = "changes-asked";
    await t.run();
    expect(t.s.n.drawn).toHaveLength(1);
    const l = await t.w.s.list(CHANGE_CLIENT, "alarm", (a) => !a.closedAt
      && a.subject.includes("change-picture/1"));
    if (!l.ok) throw new Error("unread");
    const said = await marketingAnswerAlarm(t.w.s, CHANGE_CLIENT,
      "talk-held", l.records[0]!.record.subject, t.w.h.time.iso(),
      "account-manager", { kind: "action", words: "Go on.", goOn: true });
    expect(said.ok).toBe(true);
    t.s.say.picture = "approved";
    await t.run(6);
    expect(t.counts()).toEqual([2, 2, 1]);
    expect((await t.w.rounds())[0]!.done).toBe(true);
  }, 120_000);
});
