// A seat that gives nothing usable is asked on the clock, and a declared
// answer on any row of the matter counts.
import { marketingAnswerSupport } from "../../src/marketing";
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from
  "../../src/marketing/services/figures-learning";
import { CLIENT } from "./services/m2a-kit";
import { passed, silentSeat, type SilentSeat } from "./support-silent-kit";

describe("a support seat that gives nothing usable", () => {
  it.each([["a failed call", { ok: false as const, message: "down" }, 8],
    ["no words", { ok: true as const, settled: true, en: "", ar: "" }, 13],
    ["marks alone", { ok: true as const, settled: true, en: "...",
      ar: "..." }, 13]])("%s: asked on the clock, one row, no reply of it",
    async (_n, got, calls) => {
      const { r, env, open, sent, at } = await silentSeat();
      let asks = 0;
      const minutes: number[] = [];
      for (let m = 0; m <= 30 * 60; m += 5) {
        at(m);
        const from = asks;
        await marketingAnswerSupport(env, async () => {
          asks += 1;
          return got;
        });
        if (asks > from) minutes.push(m);
      }
      expect(minutes).toEqual([0, 10, 60, 360, 720, 1080, 1440, 1800]);
      // empty words: three asks of each of two seats, then one a slot
      expect(asks).toBe(calls);
      expect(await open()).toHaveLength(1);
      // at most the honest line that management decides: never theirs
      expect(JSON.stringify(await sent())).not.toContain("...");
      expect(r).toBeDefined();
    });
});

describe("a folder that requires a job and has none", () => {
  it("24 hourly passes buy the clock's asks, with the row on file",
    async () => {
      const x = await silentSeat();
      await x.r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
        number: "C-0007", strict: true, createdAt: x.env.now() } as never);
      const asked: number[] = [];
      for (let h = 0; h < 24; h += 1) {
        x.at(h * 60);
        await marketingAnswerSupport(x.env, async (a) => {
          asked.push(a.round);
          return { ok: true, settled: false, en: "We look into it.",
            ar: "نحن ننظر في الأمر." };
        });
      }
      // each of the two seats drafts once: nothing is bought again
      expect(asked).toEqual([1, 2]);
      expect((await x.open()).length).toBeGreaterThan(0);
    });
});

const unanswered = async (x: SilentSeat) =>
  (await x.open()).filter((r) => r.record.answer === undefined);

describe("a declared answer counts on every row of the matter", () => {
  const queued = async (x: SilentSeat) => {
    const l = await x.r.ports.store.list(CLIENT, "client-message",
      (y) => y.reason === "support-reply");
    return l.ok ? l.records.map((y) => y.record.text.en) : [l.message];
  };
  /** Three failed askings, then the row of the silence. */
  async function silentRow() {
    const x = await silentSeat();
    let up = false, asks = 0;
    const tick = async (m: number) => {
      x.at(m);
      await marketingAnswerSupport(x.env, async () => {
        asks += 1;
        return up ? { ok: true, settled: true, en: "Ships Monday.",
          ar: "يشحن." } : { ok: false, message: "down" };
      });
      await passed(x);
    };
    for (const m of [0, 10, 60]) await tick(m);
    const answer = async (words: string, reply: object) => {
      const [row] = await x.open();
      return marketingAnswerAlarm(x.r.ports.store, CLIENT, "talk-held",
        row!.record.subject, x.env.now(), "account-manager",
        { kind: "action", words, reply: reply as never });
    };
    return { ...x, tick, answer, asks: () => asks,
      recover: () => { up = true; } };
  }

  it("do-not-send ends it: no more asks or rows, nothing queued",
    async () => {
      const x = await silentRow();
      expect(await x.answer("Send nothing.", { do: "do-not-send" }))
        .toEqual({ ok: true });
      const before = x.asks();
      for (let m = 70; m <= 3 * 24 * 60; m += 60) await x.tick(m);
      x.recover();
      await x.tick(4 * 24 * 60);
      await x.tick(4 * 24 * 60 + 5);
      expect(x.asks()).toBe(before);
      expect(await unanswered(x)).toEqual([]);
      expect(await queued(x)).toEqual([]);
    });

  it("an own reply on a silent row is what the client gets", async () => {
    const x = await silentRow();
    expect(await x.answer("It is on its way.\nArabic: في الطريق.",
      { do: "own-reply" })).toEqual({ ok: true });
    const before = x.asks();
    await x.tick(70);
    await x.tick(600);
    expect(x.asks()).toBe(before);
    expect(await queued(x)).toEqual(["It is on its way."]);
    expect(await unanswered(x)).toEqual([]);
  });

  it("refuses a send of a draft where none waits", async () => {
    const x = await silentRow();
    expect(await x.answer("Send it now please.",
      { do: "send-draft", print: "a" })).toMatchObject({ ok: false });
  });

  it.each(["<br>", "<p></p>", "&nbsp;", "null", "N/A",
    '{"error":"rate limit"}'])("never queues %s as a reply", async (w) => {
    for (const up of [false, true]) {
      const x = await silentSeat();
      let n = 0;
      const pass = () => marketingAnswerSupport(x.env, async () => {
        n += 1;
        return { ok: true, settled: !up || n > 1, en: w,
          ar: "يشحن الاثنين." };
      });
      await pass();
      await passed(x);
      await pass();
      expect((await queued(x)).join(" ")).not.toContain(w);
    }
  });
});
