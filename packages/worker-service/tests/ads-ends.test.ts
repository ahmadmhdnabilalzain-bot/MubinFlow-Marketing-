// Three silent ends over 40 days: a row marked settled while the thing
// still fails; a failed read of past figures named as what it is; a
// failing start, whose team matter once answered buys one more try.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { at, C, own, rig, type Rig } from "./ads-kit";

const DAY = 24;

async function open(r: Rig) {
  const got = await r.e.host.ports.store.list(C, "alarm",
    (a) => !a.closedAt && a.subject.startsWith("ads-ask "));
  if (!got.ok) throw new Error("rows not read");
  return got.records.map((x) => x.record as { subject: string;
    figures: string });
}
const matters = async (r: Rig) => (await r.records.list<{ status: string;
  at: string }>("senior-queue")).filter((x) => x.value.status === "open");

/** Ticks every 12 hours, saying yes; returns the days with no row. */
async function days(r: Rig, from: number, to: number) {
  const silent: number[] = [];
  for (let h = from * DAY; h <= to * DAY; h += 12) {
    await r.tick(at(h));
    const s = await r.state();
    if (s.step === "creatives" && s.link) {
      for (const id of Object.keys(s.creatives)) await r.yes(id);
    }
    if (s.step === "money" && s.moneyAsked && !s.money) {
      await r.yesMoney(at(h));
    }
    if (h % DAY === 0 && h >= 2 * DAY && (await open(r)).length === 0
      && (await matters(r)).length === 0) silent.push(h / DAY);
  }
  return silent;
}

async function started(plant: (r: Rig) => void) {
  const r = rig();
  plant(r);
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  return r;
}

async function settled(r: Rig, when: string) {
  for (const row of await open(r)) {
    expect(await marketingAnswerAlarm(r.e.host.ports.store, C,
      "talk-held", row.subject, when, "account-manager",
      { kind: "action", words: "dealt with", settled: true }))
      .toEqual({ ok: true });
  }
}

const fail = async (): Promise<never> => { throw new Error("down"); };

describe("a row marked settled while it still fails", () => {
  it.each([
    ["link", (r: Rig) => { r.ports.accounts.linked = fail; }],
    ["make", (r: Rig) => { r.ports.preview.show = fail; }],
    ["build", (r: Rig) => { r.ports.writers.meta!.build = fail; }],
    ["build looking first", (r: Rig) => {
      r.ports.writers.meta!.build = fail;
      r.ports.writers.meta!.looksFirst = true;
    }]])("%s: opens again", async (_n, plant) => {
    const r = await started(plant);
    await days(r, 0, 4);
    expect(await open(r)).toHaveLength(1);
    await settled(r, at(5 * DAY));
    expect(await days(r, 6, 40)).toEqual([]);
    expect(await open(r)).toHaveLength(1);
  });

  it("is one real check: a maker back again delivers", async () => {
    let real!: Rig["ports"]["preview"]["show"];
    const r = await started((x) => {
      real = x.ports.preview.show;
      x.ports.preview.show = fail;
    });
    await days(r, 0, 4);
    r.ports.preview.show = real;
    await settled(r, at(5 * DAY));
    await days(r, 6, 10);
    expect((await r.state()).step).toBe("running");
    expect(await open(r)).toEqual([]);
  });
});

it("a failed read of past figures says so", async () => {
  const r = await started((x) => { x.ports.run.totals = fail; });
  await days(r, 0, 4);
  const rows = await open(r);
  expect(rows).toHaveLength(1);
  expect(rows[0]!.figures).toContain("past figures");
  expect(rows[0]!.figures).not.toContain("accounts are not read");
});

describe("a start that keeps failing", () => {
  const starts = (r: Rig) => r.log.filter((l) => l === "try:meta").length;
  const dead = (x: Rig) => {
    x.ports.run.status = async () => "paused";
    x.ports.writers.meta!.start = async () => {
      x.log.push("try:meta");
      throw new Error("down");
    };
  };

  it("is tried three times, then once for each answered matter",
    async () => {
      const r = await started(dead);
      expect(await days(r, 0, 10)).toEqual([]);
      expect(starts(r)).toBe(3);
      const [m] = (await matters(r)).filter((x) =>
        x.key.includes("/switch-"));
      await r.records.put("senior-queue-work", m!.key,
        { of: m!.value.at, done: { at: at(11 * DAY) }, log: [] });
      await r.tick(at(11 * DAY));
      await r.tick(at(11 * DAY + 1));
      expect(starts(r)).toBe(4);
      expect((await matters(r)).map((x) => x.key)).toContain(m!.key);
      expect(await days(r, 12, 40)).toEqual([]);
      expect(starts(r)).toBe(4);
    });

  it("that fails before the platform has a matter too", async () => {
    const r = await started((x) => {
      let n = 0;
      x.ports.maySpend = async () => {
        if (++n > 0) throw new Error("down");
        return { ok: true };
      };
    });
    expect(await days(r, 0, 40)).toEqual([]);
  });
});
