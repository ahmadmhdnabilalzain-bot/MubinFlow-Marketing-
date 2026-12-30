// The runner down from before the reminder until after the window: each
// social wait is reminded first, with a date 24 hours ahead, and only
// then does silence approve.
import { describe, expect, it } from "vitest";
import { MIX1, monthRig, type Kit } from "./social-month-kit";

const rig = (o: Partial<Kit> = {}) => monthRig({ mix: MIX1,
  firstDay: "2027-03-01", plan: false, ...o });
type R = ReturnType<typeof rig>;
const tickAfter = async (r: R, h: number) => { r.hours(h); await r.tick(); };
const late = async (r: R) => (await r.msgs()).filter((m) =>
  m.key.includes("/reminder-late/"));

/** Down for 200 hours, then: a late reminder, 23 hours of nothing, and
 * approval at the date it named. */
async function down(r: R, approved: () => Promise<number>) {
  const before = await approved();
  await tickAfter(r, 200);
  expect(await approved()).toBe(before);
  const mails = await late(r);
  expect(mails.map((m) => m.kind)).toEqual(["reminder"]);
  expect(mails[0]!.en).toContain("approved on");
  await tickAfter(r, 23);
  expect(await approved()).toBe(before);
  await tickAfter(r, 1);
  expect(await approved()).toBeGreaterThan(before);
}

const bySilence = (r: R) => async () => (await r.state())!.pieces.filter(
  (p) => p.approvedBy === "silence").length;

describe("silence after the runner was down", () => {
  it("the month", async () => {
    const r = rig();
    await r.tick();
    await down(r, bySilence(r));
  });
  it("one revised post", async () => {
    const r = rig();
    await r.tick();
    r.acts.push({ id: "a1", piece: "p1", at: "x", kind: "comment",
      text: "shorter" });
    await tickAfter(r, 1);
    for (const p of (await r.state())!.pieces.filter((x) => x.id !== "p1")) {
      r.acts.push({ id: `ok-${p.id}`, piece: p.id, at: "x",
        kind: "approve" });
    }
    await tickAfter(r, 1);
    await down(r, bySilence(r));
  });
  it("the video scripts", async () => {
    const r = rig({ plan: true });
    await r.tick();
    await down(r, async () => (await r.state())!.pieces.filter(
      (p) => p.scripting?.by === "silence").length);
  });
  it("the campaign direction", async () => {
    const r = rig();
    r.ports.directions = (async () => ({ options: [{ say: "a" },
      { say: "b" }, { say: "c" }], pick: 1 })) as never;
    await r.tick();
    await down(r, async () =>
      (await r.state())!.direction?.by === "silence" ? 1 : 0);
  });
});
