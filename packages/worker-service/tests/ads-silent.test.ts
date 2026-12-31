// A failing ad maker or a silent campaign writer over 40 days (LEDGER 4un,
// 5dg): at most three asks, then one stored row with the order's id; an
// unanswered build is never sent again by itself; goOn buys one more
// try, stop buys none. Stand-in doors and memory stores only.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import type { AdsCampaignPort, AdsPlatform } from "../src/ads-ports";
import { at, C, ORDER, own, rig, type Rig } from "./ads-kit";

type Row = { subject: string; order?: string; owner: string;
  closedAt?: string; figures: string };

async function open(r: Rig): Promise<Row[]> {
  const got = await r.e.host.ports.store.list(C, "alarm",
    (a) => !a.closedAt);
  if (!got.ok) throw new Error("rows not read");
  return got.records.map((x) => x.record as Row);
}
const asks = async (r: Rig) => (await open(r))
  .filter((x) => x.subject.startsWith("ads-ask "));
const builds = (r: Rig, p: AdsPlatform) =>
  r.log.filter((l) => l === `build:${p}`).length;

/** Ticks every 12 hours from `from` to `to` days; the client says yes to
 * what waits; every day an undelivered order must have a row. */
async function days(r: Rig, from: number, to: number) {
  const silent: number[] = [];
  for (let h = from * 24; h <= to * 24; h += 12) {
    await r.tick(at(h));
    const s = await r.state();
    if (s.step === "creatives" && s.link) {
      for (const id of Object.keys(s.creatives)) await r.yes(id);
    }
    if (s.step === "money" && s.moneyAsked && !s.money) {
      await r.yesMoney(at(h));
    }
    const now = await r.state();
    if (now.step !== "running" && h % 24 === 0 && h >= 48
      && (await open(r)).length === 0) silent.push(h / 24);
  }
  return silent;
}

async function started(plant: (r: Rig) => void = () => {}) {
  const r = rig();
  plant(r);
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  return r;
}

async function answer(r: Rig, row: Row, when: string,
  a: { goOn?: true; settled?: true; stop?: true }) {
  const out = await marketingAnswerAlarm(r.e.host.ports.store, C,
    "talk-held", row.subject, when, "account-manager", { kind: "action",
      words: "looked at it", ...(a.goOn ? { goOn: true as const } : {}),
      ...(a.settled ? { settled: true as const } : {}),
      ...(a.stop ? { reply: { do: "stop" as const } } : {}) });
  expect(out).toEqual({ ok: true });
}

const deadWriter = (r: Rig, looksFirst = false) => {
  for (const [p, w] of Object.entries(r.ports.writers)) {
    const dead: AdsCampaignPort["build"] = async () => {
      r.log.push(`build:${p}`);
      throw new Error("no answer");
    };
    Object.assign(w!, { build: dead,
      ...(looksFirst ? { looksFirst: true } : {}) });
  }
};

/** A maker whose every try fails until `talk.back` is set. */
const deadMaker = (r: Rig) => {
  const talk = { calls: 0, back: false };
  const real = r.ports.preview.show;
  r.ports.preview.show = async (...a) => {
    talk.calls++;
    if (!talk.back) throw new Error("no answer");
    return real(...a);
  };
  return talk;
};

describe("a failing creative maker", () => {
  it("is asked three times in 40 days, then one row", async () => {
    let talk!: ReturnType<typeof deadMaker>;
    const r = await started((x) => { talk = deadMaker(x); });
    expect(await days(r, 0, 40)).toEqual([]);
    expect(talk.calls).toBe(3);
    const rows = await asks(r);
    expect(rows).toMatchObject([{ order: ORDER,
      subject: `ads-ask make ${ORDER}`, owner: "account-manager" }]);
  });

  it("gets one more try for a late goOn, at the next tick", async () => {
    let talk!: ReturnType<typeof deadMaker>;
    const r = await started((x) => { talk = deadMaker(x); });
    await days(r, 0, 10);
    await answer(r, (await asks(r))[0]!, at(300 * 24), { goOn: true });
    await r.tick(at(300 * 24 + 1));
    expect(talk.calls).toBe(4);
    await r.tick(at(300 * 24 + 2));
    expect(talk.calls).toBe(4);
    expect(await asks(r)).toHaveLength(1);
    // and a second goOn that works closes the row and delivers
    await answer(r, (await asks(r))[0]!, at(301 * 24), { goOn: true });
    talk.back = true;
    await days(r, 301, 305);
    expect((await r.state()).step).toBe("running");
    expect(await asks(r)).toEqual([]);
  });

  it("stop wakes nothing", async () => {
    let talk!: ReturnType<typeof deadMaker>;
    const r = await started((x) => { talk = deadMaker(x); });
    await days(r, 0, 5);
    await answer(r, (await asks(r))[0]!, at(6 * 24), { stop: true });
    talk.back = true;
    await days(r, 6, 40);
    expect(talk.calls).toBe(3);
  });
});

describe("a build with no known end", () => {
  it("is not sent again, and goOn sends it once", async () => {
    const r = await started((x) => { x.st.crash = true; });
    expect(await days(r, 0, 20)).toEqual([]);
    expect(builds(r, "meta")).toBe(1);
    expect(builds(r, "tiktok")).toBe(1);
    const rows = await asks(r);
    expect(rows).toMatchObject([{ order: ORDER,
      subject: `ads-ask build-meta ${ORDER}` }]);
    await answer(r, rows[0]!, at(100 * 24), { goOn: true });
    await days(r, 100, 103);
    expect(builds(r, "meta")).toBe(2);
    expect((await r.state()).step).toBe("running");
    expect(await asks(r)).toEqual([]);
  });

  it("a writer that never answers: one call and one row each", async () => {
    const r = await started((x) => deadWriter(x));
    expect(await days(r, 0, 40)).toEqual([]);
    expect([builds(r, "meta"), builds(r, "tiktok")]).toEqual([1, 1]);
    expect((await asks(r)).map((x) => x.order)).toEqual([ORDER, ORDER]);
    await answer(r, (await asks(r))[0]!, at(41 * 24), { goOn: true });
    await days(r, 41, 50);
    expect(builds(r, "meta") + builds(r, "tiktok")).toBe(3);
    expect(await asks(r)).toHaveLength(2);
  });

  it("a writer that looks first is asked three times", async () => {
    const r = await started((x) => deadWriter(x, true));
    expect(await days(r, 0, 40)).toEqual([]);
    expect([builds(r, "meta"), builds(r, "tiktok")]).toEqual([3, 3]);
    expect(await asks(r)).toHaveLength(2);
  });

  it("takes what a writer that looks first finds", async () => {
    const r = await started((x) => {
      x.st.crash = true;
      x.ports.writers.meta!.looksFirst = true;
    });
    await days(r, 0, 10);
    expect((await r.state()).step).toBe("running");
    expect(builds(r, "meta")).toBe(2);
    expect(await asks(r)).toEqual([]);
  });

  it("an answer that cannot tell is one row and no second call",
    async () => {
      const r = await started((x) => {
        x.ports.writers.meta!.build = async () => {
          x.log.push("build:meta");
          return { ok: false, why: "outcome unknown", mend: "unknown" };
        };
      });
      expect(await days(r, 0, 40)).toEqual([]);
      expect(builds(r, "meta")).toBe(1);
      expect(await open(r)).toHaveLength(1);
      expect((await r.records.list<{ status: string }>("senior-queue"))
        .filter((x) => x.value.status === "open")).toEqual([]);
    });

  it("a closed order closes its rows", async () => {
    const r = await started((x) => deadWriter(x));
    await days(r, 0, 3);
    const rec = await r.records.get<object>("ads-order-config",
      `${C}/${ORDER}`);
    await r.records.put("ads-order-config", `${C}/${ORDER}`,
      { ...rec, closed: true });
    await r.tick(at(4 * 24));
    expect(await asks(r)).toEqual([]);
  });
});

describe("a delivered order", () => {
  it("stays running when silence meets a late ad", async () => {
    const r = await started();
    await days(r, 0, 5);
    const key = `${C}/${ORDER}`;
    await r.records.put("ads-order", key,
      { ...await r.state(), late: ["tiktok"] });
    r.ports.maySpend = async () => {
      throw Object.assign(new Error("no answer"), { held: true });
    };
    await r.tick(at(6 * 24));
    expect((await r.state()).held.launch).toEqual(["no answer"]);
    expect((await r.state()).step).toBe("running");
  });

  it("has no row of this kind", async () => {
    const r = await started();
    await days(r, 0, 5);
    expect((await r.state()).step).toBe("running");
    expect([builds(r, "meta"), builds(r, "tiktok")]).toEqual([1, 1]);
    expect(await asks(r)).toEqual([]);
  });
});
