// A post sent back that no maker takes, against every answer of the
// account manager: what runs, what the client is asked, whether the row
// stays. A cut at any write of "settled" ends the same way.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "../../../src/marketing";
import { marketingNewestBack }
  from "../../../src/marketing/services/newest-back";
import { LATE, NOW, SUBJECT, WORDS, world } from "./sent-back-world";

describe("no maker took it", () => {
  it("a note: nothing runs, nothing is asked, the row stays", async () => {
    const w = await world();
    expect(await w.answer(NOW)).toEqual({ ok: true });
    expect(await w.state()).toMatchObject({ asks: [], open: true,
      runsAsked: [] });
  });

  it("goOn: exactly one run is asked, with the words", async () => {
    const w = await world();
    expect(await w.answer(NOW, { goOn: true })).toEqual({ ok: true });
    const s = await w.state();
    expect(s.runsAsked.map((x) => x.wordsData)).toEqual([WORDS]);
    expect(s).toMatchObject({ asks: [], open: true });
  });

  it("settled: asked once again, the round given back", async () => {
    const w = await world();
    expect(await w.answer(NOW, { settled: true })).toEqual({ ok: true });
    const s = await w.state();
    expect(s.asks).toHaveLength(1);
    expect(s).toMatchObject({ open: false, givenBack: true,
      runsAsked: [] });
    expect(s.post!.state).toBe("ready");
  });

  it("settled after its date: asked with no date, nothing goes out on the"
    + " old one, and a person is told", async () => {
    const w = await world();
    const old = (await w.state()).post!.dueAt;
    expect(await w.answer(LATE, { settled: true })).toEqual({ ok: true });
    const s = await w.state();
    const [ask] = s.asks;
    expect(s.post).toMatchObject({ state: "ready", undated: true });
    // no date is made up: the planned one stays, marked undated
    expect(ask!.dueAt).toBe(old);
    expect(ask).toMatchObject({ silenceUntil: "never" });
    expect(ask!.notAfter).toBeUndefined();
    const rows = await w.S.list(w.C, "alarm",
      (a) => a.subject.startsWith("new date "));
    expect(rows.ok && rows.records).toHaveLength(1);
  });

  it.each([1, 2, 3, 4])("settled cut at write %i, then again: one ask, "
    + "closed", async (cut) => {
    for (const at of [NOW, LATE]) {
      const w = await world();
      const s: any = w.S;
      const real = { create: s.create.bind(s), replace: s.replace.bind(s) };
      let n = 0;
      for (const k of ["create", "replace"] as const) {
        s[k] = async (...a: unknown[]) => (++n === cut
          ? { ok: false, code: "store-failed", message: "down" }
          : (real[k] as any)(...a));
      }
      await w.answer(at, { settled: true }).catch(() => undefined);
      s.create = real.create;
      s.replace = real.replace;
      const half = await w.state();
      // never closed with the client not asked
      if (!half.open) expect(half.asks).toHaveLength(1);
      if (half.open) await w.answer(at, { settled: true });
      const end = await w.state();
      expect(end.asks).toHaveLength(1);
      expect(end).toMatchObject({ open: false, givenBack: true });
      expect(end.post!.state).toBe("ready");
    }
  });
});

describe("the newest version is asked within its job", () => {
  const doc = (job: string, version: number, status: string) => ({
    jobNumber: job, key: "k", envelope: { artifact: "website-copy",
      version, status } }) as never;

  it("another job's newer copy of the same name hides nothing", () => {
    const back = marketingNewestBack([doc("J1", 1, "changes-requested"),
      doc("J2", 2, "draft")]);
    expect(back.map((d) => d.jobNumber)).toEqual(["J1"]);
  });

  it("its own job's newer version does", () => {
    expect(marketingNewestBack([doc("J1", 1, "changes-requested"),
      doc("J1", 2, "draft")])).toEqual([]);
  });
});
