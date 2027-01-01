// The due-talks reader: one asking a wake, of one seat, nothing made.
import { describe, expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkUnheard,
  marketingTalkNeedsPerson, marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import { marketingSeatsAbove } from "@payroll/contract";
import { marketingTalksWake } from
  "../../../src/marketing/services/talks-wake";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const LATER = "2026-12-06T09:10:00.000Z";

const open = () => marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
  channel: "consult", opener: "copywriter", to: "creative-director",
  askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT);
/** The answerer said nothing until its askings were used up. */
const silent = () => {
  let t = open();
  do {
    t = marketingTalkUnheard(t, t.to, AT);
  } while (!marketingTalkNeedsPerson(t));
  return t;
};

async function rig() {
  const r = await m2aRig();
  const t = silent();
  await r.ports.store.create(CLIENT, "consult", t);
  const asked: string[] = [];
  const pass = (at: string) => marketingTalksWake(r.ports.store, CLIENT,
    at, { consult: async (_c, _t, who) => { asked.push(who); } });
  return { r, asked, pass };
}

describe("the due-talks reader", () => {
  it("asks nobody before the time", async () => {
    const { asked, pass } = await rig();
    await pass(AT);
    expect(asked).toEqual([]);
  });
  it("asks the silent seat once, though two passes run", async () => {
    const { asked, pass } = await rig();
    const got = await pass(LATER);
    await pass(LATER);
    expect(asked).toEqual(["creative-director"]);
    expect(got.woken).toEqual([{ id: "talk-1",
      who: "creative-director" }]);
  });
  it("leaves a channel with no asker untouched and names it", async () => {
    const { r } = await rig();
    const got = await marketingTalksWake(r.ports.store, CLIENT, LATER,
      {});
    expect(got.unasked).toEqual(["talk-1"]);
    const l = await r.ports.store.list(CLIENT, "consult");
    expect(l.ok && l.records[0]!.record.turns)
      .toEqual(silent().turns);
  });
  it("asks the same silent seat once more at the next slot", async () => {
    const { asked, pass } = await rig();
    await pass(LATER);
    await pass("2026-12-06T09:59:00.000Z");
    await pass("2026-12-06T10:00:00.000Z");
    expect(asked).toEqual(["creative-director", "creative-director"]);
  });
  it("asks again next slot where the asking threw", async () => {
    const { r } = await rig();
    let calls = 0;
    const askers = { consult: async () => {
      calls += 1;
      if (calls === 1) throw new Error("the run stopped");
    } };
    const at = (x: string) =>
      marketingTalksWake(r.ports.store, CLIENT, x, askers);
    expect((await at(LATER)).failed).toHaveLength(1);
    await at("2026-12-06T10:00:00.000Z");
    expect(calls).toBe(2);
  });
  it("asks the manager above after a manager's three wakes", async () => {
    const r = await m2aRig();
    let t = open();
    const first = "creative-director" as const;
    t = { ...t, to: "graphic-designer", ruler: first };
    do {
      t = marketingTalkUnheard(t, first, AT);
    } while (!marketingTalkNeedsPerson(t));
    await r.ports.store.create(CLIENT, "consult", t);
    const asked: string[] = [];
    let when = "";
    // each asking ends in silence, as the product files it
    const askers = { consult: async (_c: string, t: { id: string },
      who: string) => {
      asked.push(who);
      const got = await r.ports.store.get(CLIENT, "consult", t.id);
      if (!got.ok) throw new Error(got.message);
      await r.ports.store.replace(CLIENT, "consult", marketingTalkUnheard(
        got.record as never, who, when), got.version);
    } };
    for (const x of ["09:10", "10:00", "15:00", "21:00"]) {
      when = `2026-12-06T${x}:00.000Z`;
      await marketingTalksWake(r.ports.store, CLIENT, when, askers);
    }
    expect(asked.slice(0, 3)).toEqual([first, first, first]);
    expect(asked[3]).toBe(marketingSeatsAbove(first)[0]);
  });
  it("is asked at once after a client's newer act", async () => {
    const { asked, r } = await rig();
    const askers = { consult: async (_c: string, _t: unknown,
      who: string) => { asked.push(who); } };
    const early = "2026-12-06T09:01:00.000Z";
    const at = (clientAt?: string) => marketingTalksWake(r.ports.store,
      CLIENT, "2026-12-06T09:02:00.000Z", askers, clientAt);
    await at("2026-12-06T08:00:00.000Z");
    expect(asked).toEqual([]);
    await at(early);
    await at(early);
    expect(asked).toEqual(["creative-director"]);
  });
  it("files one row a talk, the account manager's", async () => {
    const { r, pass } = await rig();
    await pass(LATER);
    await pass("2026-12-06T10:00:00.000Z");
    const l = await r.ports.store.list(CLIENT, "alarm");
    expect(l.ok && l.records.map((x) => [x.record.kind, x.record.owner,
      x.record.subject])).toEqual([["talk-held",
      "account-manager", "talk talk-1"]]);
  });
  it("is still asked after twelve wakes: one alarm, never closed",
    async () => {
      const { asked, pass, r } = await rig();
      for (let day = 7; day < 19; day += 1) {
        const d = String(day).padStart(2, "0");
        await pass(`2026-12-${d}T09:00:00.000Z`);
      }
      expect(asked).toHaveLength(12);
      const t = await r.ports.store.list(CLIENT, "consult");
      expect(t.ok && t.records[0]!.record.state).toBe("open");
      const a = await r.ports.store.list(CLIENT, "alarm");
      expect(a.ok && a.records.length).toBe(1);
    });
  it("is never woken where a seat said no", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "consult",
      { ...silent(), turns: [...silent().turns, { by: "creative-director",
        kind: "event", text: "A hard rule forbids it.", at: AT,
        refusal: true }] });
    const asked: string[] = [];
    await marketingTalksWake(r.ports.store, CLIENT,
      "2026-12-30T09:00:00.000Z", { consult: async (_c, _t, who) => {
        asked.push(who);
      } });
    expect(asked).toEqual([]);
  });
});
