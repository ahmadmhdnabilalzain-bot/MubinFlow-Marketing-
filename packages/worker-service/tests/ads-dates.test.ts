// A late yes to the money: what was bought is N full days from the first
// day the ads run, so the paused campaign's days are moved and read back
// before it is switched on. Where they cannot be, nothing is switched on
// and one row asks a person. Stand-in doors only.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { addDays, gulfDate } from "../src/ads-core";
import type { AdsCampaignPort } from "../src/ads-ports";
import { at, C, own, rig, type Rig } from "./ads-kit";

const DAY = 24;

/** Both campaigns built; the money is approved on day `day`. */
async function approvedOn(day: number, plant: (r: Rig) => void = () => {}) {
  const r = rig();
  plant(r);
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(at(0));
  for (const id of Object.keys((await r.state()).creatives)) await r.yes(id);
  await r.tick(at(1));
  const when = at(day * DAY + 2);
  await r.yesMoney(when);
  await r.tick(when);
  return { r, today: gulfDate(when) };
}

const edits = (r: Rig) => r.log.filter((l) => l.startsWith("redate:"));
const starts = (r: Rig) => r.log.filter((l) => l.startsWith("start:"));

async function rows(r: Rig) {
  const got = await r.e.host.ports.store.list(C, "alarm",
    (a) => !a.closedAt && a.subject.startsWith("ads-ask dates-"));
  if (!got.ok) throw new Error("rows not read");
  return got.records.map((x) => x.record as { subject: string;
    figures: string });
}

const each = (r: Rig, f: (w: AdsCampaignPort) => void) =>
  Object.values(r.ports.writers).forEach((w) => f(w!));

describe("the money approved on day 20", () => {
  it("moves both campaigns to 30 full days, then starts", async () => {
    const { r, today } = await approvedOn(20);
    const end = addDays(today, 29);
    expect(edits(r)).toEqual([`redate:meta:${today}:${end}`,
      `redate:tiktok:${today}:${end}`]);
    expect(starts(r)).toHaveLength(2);
    expect((await r.state()).plan!.startDate).toBe(today);
    // still running on its last day: the run counts from the move
    await r.tick(at(49 * DAY + 2));
    expect((await r.state()).step).toBe("running");
    expect(await rows(r)).toEqual([]);
  });

  it("on time, nothing is edited", async () => {
    const { r } = await approvedOn(0);
    expect(edits(r)).toEqual([]);
    expect(starts(r)).toHaveLength(2);
  });

  it.each([
    ["no door to move them", undefined],
    ["a refused edit", async () => ({ ok: false as const, why: "no" })],
    ["other days read back", async () => ({ ok: true as const,
      read: { startDate: "2026-12-02", endDate: "2026-12-31" } })]])(
    "%s: nothing starts, one row each", async (_n, door) => {
      const { r, today } = await approvedOn(20, (x) => each(x, (w) => {
        if (door) w.redate = door; else delete w.redate;
      }));
      await r.tick(at(21 * DAY));
      expect(starts(r)).toEqual([]);
      const got = await rows(r);
      expect(got.map((x) => x.subject).sort()).toEqual(
        ["ads-ask dates-meta o1", "ads-ask dates-tiktok o1"]);
      expect(got[0]!.figures).toContain(today);
      expect(got[0]!.figures).toContain(addDays(today, 29));
    });

  it("a person who set them by hand says goOn, and it starts",
    async () => {
      const { r } = await approvedOn(20, (x) => each(x, (w) => {
        delete w.redate;
      }));
      for (const row of await rows(r)) {
        expect(await marketingAnswerAlarm(r.e.host.ports.store, C,
          "talk-held", row.subject, at(20 * DAY + 3), "account-manager",
          { kind: "action", words: "set", goOn: true }))
          .toEqual({ ok: true });
      }
      await r.tick(at(20 * DAY + 4));
      expect(starts(r)).toHaveLength(2);
      expect(await rows(r)).toEqual([]);
    });
});

describe("days set by hand and answered later", () => {
  async function byHand(r: Rig, when: string) {
    for (const row of await rows(r)) {
      expect(await marketingAnswerAlarm(r.e.host.ports.store, C,
        "talk-held", row.subject, when, "account-manager",
        { kind: "action", words: "set", goOn: true })).toEqual({ ok: true });
    }
    await r.tick(when);
  }

  it("on another day nothing starts: the new days are asked", async () => {
    const kept: string[] = [];
    const { r } = await approvedOn(20, (x) => each(x, (w) => {
      delete w.redate;
      w.keepDates = async (_c, _o, _b, d) => { kept.push(d.endDate); };
    }));
    const late = at(29 * DAY + 3), today = gulfDate(late);
    await byHand(r, late);
    expect(starts(r)).toEqual([]);
    const got = await rows(r);
    expect(got).toHaveLength(2);
    expect(got[0]!.figures).toContain(today);
    expect(got[0]!.figures).toContain(addDays(today, 29));
    await byHand(r, at(29 * DAY + 4));
    expect(starts(r)).toHaveLength(2);
    // the writer is told the days a person set, or it refuses the start
    expect(kept).toEqual([addDays(today, 29), addDays(today, 29)]);
    expect((await r.state()).plan!.startDate).toBe(today);
  });
});

it("a manager's stop on the client's row pauses too", async () => {
  const { r } = await approvedOn(0);
  await r.e.host.ports.store.create(C, "support-entry", { id: "sp-1",
    client: C, signedIn: true, topic: "other", email: "o@demo.example",
    message: "stop", lang: "en", at: at(5), matter: "client-comms",
    seat: "account-manager", escalatesTo: "managing-director",
    forward: "no-address", state: "open" } as never);
  const paused: string[] = [];
  r.ports.run.pause = async (_c, _o, x) => { paused.push(x); };
  await r.tick(at(6));
  expect(await marketingAnswerAlarm(r.e.host.ports.store, C, "talk-held",
    "ads-wrote o1", at(7), "account-manager", { kind: "action",
      words: "stop", reply: { do: "stop" } })).toEqual({ ok: true });
  await r.tick(at(8));
  expect(paused.sort()).toEqual(["meta", "tiktok"]);
});
