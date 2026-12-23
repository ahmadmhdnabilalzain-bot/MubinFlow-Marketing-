// A stop holds: a campaign paused in the client's own account, one whose
// days are over, a pause the platform did not take, a plan changed after
// the money was approved, a change that cannot be written, and figures
// that were not read. Over stand-ins that keep state and remember keys.
import { describe, expect, it } from "vitest";
import { adsReportJobs, REPORT, reportWords, type MonthReport }
  from "../src/ads-report";
import { adsRunJobs } from "../src/ads-run";
import { settle, SWITCH, switchBuilt, want, type Switch }
  from "../src/ads-switch";
import { AnswerLost, StartRefused, type AdsBuilt }
  from "../src/ads-ports";
import { TEAM_MATTERS } from "../src/team-matter";
import { at, C, FORM, ORDER } from "./ads-kit";
import { approved, world, type World } from "./ads-switch-kit";

async function running(platforms: ("meta" | "tiktok")[] = ["meta"]) {
  const w = world(platforms);
  await approved(w, platforms);
  await w.tick(at(4));
  const starts: string[] = [];
  for (const x of platforms) {
    const writer = w.ports.writers[x]!, real = writer.start;
    writer.start = async (...a) => { starts.push(x);
      return real.apply(writer, a); };
  }
  return { ...w, starts };
}
const run = (w: World, hours: number) =>
  adsRunJobs(w.e, w.ports, C, at(hours), true);
const said = async (w: World, re: RegExp) =>
  (await w.msgs()).filter((m) => re.test(m.en)).length;
const sw = async (w: World, id = "meta-c1") => (await w.records.get<Switch>(
  SWITCH, `${C}/${ORDER}/${id}`))!;
const PAUSED_THERE = /paused in your .* ads account/;

describe("a campaign paused in the client's own account", () => {
  it("stays paused; the team and the client are told once", async () => {
    const w = await running();
    w.state.set("meta-c1", "paused");
    await run(w, 28);
    await run(w, 52);
    expect(w.starts).toEqual([]);
    expect(w.state.get("meta-c1")).toBe("paused");
    expect(await said(w, PAUSED_THERE)).toBe(1);
    const matters = await w.records.list<{ reasons: string[] }>(
      TEAM_MATTERS);
    expect(JSON.stringify(matters)).toContain("Start it only if");
  });

  it("is still ours to restart after our own pause", async () => {
    const w = await running();
    await want(w.e, C, ORDER, "meta-c1", (s) => { s.holds.crisis = at(5); });
    await settle(w.e, w.ports, C, ORDER, "meta-c1", at(5));
    expect(w.state.get("meta-c1")).toBe("paused");
    await want(w.e, C, ORDER, "meta-c1", (s) => { delete s.holds.crisis; });
    await settle(w.e, w.ports, C, ORDER, "meta-c1", at(6));
    expect(w.state.get("meta-c1")).toBe("live");
  });
});

describe("a campaign that ran its full term", () => {
  it("is not started, and no one is told it never ran", async () => {
    const w = await running();
    w.state.set("meta-c1", "ended");
    await run(w, 28);
    await run(w, 52);
    expect(w.starts).toEqual([]);
    expect(await said(w, /days of your ad passed|not started yet/)).toBe(0);
  });
});

describe("a start found to be too late, for one that had run", () => {
  it("is never said to have missed its approval", async () => {
    const w = await running();
    await want(w.e, C, ORDER, "meta-c1", (s) => { s.holds.crisis = at(5); });
    await settle(w.e, w.ports, C, ORDER, "meta-c1", at(5));
    w.ports.writers.meta!.start = async () => {
      throw new StartRefused("ended", "the last day has passed");
    };
    await want(w.e, C, ORDER, "meta-c1", (s) => { delete s.holds.crisis; });
    await settle(w.e, w.ports, C, ORDER, "meta-c1", at(6));
    expect(await said(w, /before it was approved/)).toBe(0);
    expect(await said(w, /days of this campaign are over/)).toBe(1);
  });
});

describe("a pause the platform did not take", () => {
  /** The first try fails and is remembered under its key. */
  async function failing(lost: boolean) {
    const w = await running();
    delete w.ports.run.status;
    const keys: string[] = [], failed = new Set<string>();
    w.ports.run.pause = async (_c, _o, _x, id, intent) => {
      keys.push(intent!);
      if (keys.length === 1) failed.add(intent!);
      if (failed.has(intent!)) {
        throw lost && keys.length === 1 ? new AnswerLost("no answer")
          : new Error("not paused");
      }
      w.state.set(id, "paused");
    };
    await want(w.e, C, ORDER, "meta-c1", (s) => { s.holds.closed = at(5); });
    for (const h of [5, 6, 7]) {
      await settle(w.e, w.ports, C, ORDER, "meta-c1", at(h));
    }
    return { w, keys };
  }
  it("is asked again under a new key", async () => {
    const { w, keys } = await failing(false);
    expect(keys[1]).not.toBe(keys[0]);
    expect(w.state.get("meta-c1")).toBe("paused");
  });
  it("keeps the key while only the answer was lost", async () => {
    const { w, keys } = await failing(true);
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[1]);
    expect(w.state.get("meta-c1")).toBe("paused");
  });
});

describe("figures that were not read", () => {
  async function report(unread: string[]) {
    const w = await running(["meta", "tiktok"]);
    w.ports.run.totals = async (_c, _o, x) => {
      if (unread.includes(x)) throw new Error("not read");
      return { spendAed: 120, clicks: 9, results: 3 };
    };
    for (const h of [24 * 40, 24 * 41, 24 * 42]) {
      await adsReportJobs(w.e, w.ports, C, at(h));
    }
    return (await w.records.get<MonthReport>(REPORT, `${C}/${ORDER}`))!;
  }
  it("leaves them out of the sales block and says so", async () => {
    const rep = await report(["tiktok"]);
    expect(rep.roi!.words.en).toContain("could not read the figures of "
      + "TikTok");
    expect(rep.roi!.words.en).not.toMatch(/AED 0\b/);
    expect(rep.roi!.platforms.map((p) => p.platform)).toEqual(["meta"]);
  });
  it("never shows zeros when none was read", async () => {
    const rep = await report(["meta", "tiktok"]);
    const en = reportWords(rep).en;
    expect(en).toContain("could not read");
    expect(en).not.toMatch(/AED 0\b|showed 0\b/);
  });
});

describe("a new plan after the money was approved", () => {
  it("leaves a kept campaign unable to start on the old sum", async () => {
    const w = world(["meta", "tiktok"]);
    await approved(w, ["meta", "tiktok"]);
    const paid = w.ports.maySpend;
    w.ports.maySpend = async () => ({ ok: false, reason: "unpaid" });
    await w.tick(at(4));
    await want(w.e, C, ORDER, "meta-c1", (s) => { s.approval ??= {
      plan: "o1-plan1", totalAed: 12000, by: "Sara", at: at(3),
      how: "client-signed-in" }; });
    // the same share for meta, another for tiktok
    w.st.form = { ...FORM, platforms: [{ platform: "meta",
      adAccount: null }, { platform: "tiktok", adAccount: "new" }] };
    w.st.linked = [w.st.linked[0]!, { ...w.st.linked[1]!,
      accountId: "tiktok-2" }];
    await w.ports.accounts.linked(C, ORDER);
    await w.records.put("ads-order", `${C}/${ORDER}`, {
      ...await w.records.get<object>("ads-order", `${C}/${ORDER}`),
      step: "link" });
    await w.tick(at(5));
    w.ports.maySpend = paid;
    expect((await w.records.get<{ plan: { id: string } }>("ads-order",
      `${C}/${ORDER}`))!.plan.id).toBe("o1-plan2");
    expect((await sw(w)).approval).toBeUndefined();
    await run(w, 28);
    expect(w.state.get("meta-c1")).toBe("paused");
  });
});

describe("a change that cannot be written", () => {
  it("is tried a few times, then left to the team", async () => {
    const w = world(["meta"]);
    w.st.linked = [{ platform: "meta", accountId: "meta-1",
      username: "bakery", owned: true }];
    await w.pay();
    await w.tick(at(0));
    let calls = 0;
    w.ports.preview.rewrite = async () => { calls += 1;
      throw new Error("the model failed"); };
    w.act({ kind: "revise", creative: "cr-meta", note: "shorter" });
    for (let h = 1; h < 9; h += 1) await w.tick(at(h));
    expect(calls).toBe(3);
    const matters = await w.records.list(TEAM_MATTERS);
    expect(JSON.stringify(matters)).toContain("not tried again");
  });
});

describe("a retired campaign made again for a new plan", () => {
  it("drops the old approval", async () => {
    const w = await running();
    await want(w.e, C, ORDER, "meta-c1", (s) => { s.holds.retired = at(5); });
    const s = await sw(w);
    await switchBuilt(w.e, C, ORDER, s.built as AdsBuilt);
    expect((await sw(w)).approval).toBeUndefined();
  });
});

describe("nothing starts without both gates", () => {
  async function held(block: (w: World) => Promise<void>) {
    const w = await running();
    await want(w.e, C, ORDER, "meta-c1", (s) => { delete s.ran;
      delete s.starting; });
    w.state.set("meta-c1", "paused");
    await block(w);
    await settle(w.e, w.ports, C, ORDER, "meta-c1", at(6));
    return w.starts;
  }
  it("the spend gate", async () => {
    expect(await held(async (w) => {
      w.ports.maySpend = async () => ({ ok: false, reason: "unpaid" });
    })).toEqual([]);
  });
  it("a crisis hold", async () => {
    expect(await held((w) => want(w.e, C, ORDER, "meta-c1",
      (s) => { s.holds.crisis = at(5); }))).toEqual([]);
  });
});
