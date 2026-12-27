// A try a person bought, and the process dies in it: at the call, or at
// any write on the answer's road. The same row is raised again, never a
// silent answered row. Also: a link or a plan failing on our side has a
// row, and the order then waits on nobody but us. Stand-ins only.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { adsOrderWatch } from "../src/ads-core";
import { START, at, C, FORM, ORDER, own, rig, type Rig } from "./ads-kit";

type Row = { subject: string; answer?: object; figures: string };
type Kind = "make" | "build";

async function open(r: Rig): Promise<Row[]> {
  const got = await r.e.host.ports.store.list(C, "alarm",
    (a) => !a.closedAt && a.subject.startsWith("ads-ask "));
  if (!got.ok) throw new Error("rows not read");
  return got.records.map((x) => x.record as Row);
}

/** A rig whose maker or meta writer never answers; `calls` counts them;
 * `hang` makes the next call one that never comes back. */
async function dead(kind: Kind) {
  const r = rig();
  const d = { calls: 0, hang: false };
  const no = async (): Promise<never> => {
    d.calls++;
    if (d.hang) return new Promise<never>(() => {});
    throw new Error("no answer");
  };
  if (kind === "make") r.ports.preview.show = no;
  else r.ports.writers.meta!.build = no;
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  for (let h = 0; h < 6; h++) {
    await r.tick(at(h));
    const s = await r.state();
    if (s.step === "creatives" && s.link) {
      for (const id of Object.keys(s.creatives)) await r.yes(id);
    }
  }
  expect(await open(r)).toHaveLength(1);
  return { r, d };
}

async function goOn(r: Rig) {
  expect(await marketingAnswerAlarm(r.e.host.ports.store, C, "talk-held",
    (await open(r))[0]!.subject, at(100), "account-manager",
    { kind: "action", words: "again", goOn: true })).toEqual({ ok: true });
}

/** From the `k`th write on, every write fails: the process is gone. */
function cutAt(r: Rig, k: number) {
  const seen = { n: 0 };
  const undo: (() => void)[] = [];
  const wrap = (on: Record<string, any>, name: string) => {
    const real = on[name];
    on[name] = async (...a: unknown[]) => {
      if (++seen.n >= k) throw new Error("cut");
      return real.apply(on, a);
    };
    undo.push(() => { on[name] = real; });
  };
  wrap(r.records as never, "put");
  wrap(r.e.host.ports.store as never, "create");
  wrap(r.e.host.ports.store as never, "replace");
  return { seen, restore: () => undo.forEach((u) => u()) };
}

describe.each(["make", "build"] as const)("a bought try of the %s", (kind) =>
{
  it("that never comes back raises the row again", async () => {
    const { r, d } = await dead(kind);
    await goOn(r);
    d.hang = true;
    const before = d.calls;
    void r.tick(at(101));
    await new Promise((ok) => setTimeout(ok, 50));
    expect(d.calls).toBe(before + 1);
    d.hang = false;
    await r.tick(at(102));
    expect(d.calls).toBe(before + 1);
    const rows = await open(r);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.answer).toBeUndefined();
    expect(rows[0]!.figures).toContain("Asked");
  });

  it("cut at any write leaves a row that waits for a person", async () => {
    let writes = 1;
    for (let k = 1; k <= writes; k++) {
      const { r } = await dead(kind);
      await goOn(r);
      const cut = cutAt(r, k);
      await r.tick(at(101)).catch(() => {});
      writes = Math.max(writes, cut.seen.n);
      cut.restore();
      for (let h = 102; h < 108; h++) await r.tick(at(h));
      const rows = await open(r);
      expect(rows, `cut at write ${k}`).toHaveLength(1);
      expect(rows[0]!.answer, `cut at write ${k}`).toBeUndefined();
    }
    expect(writes).toBeGreaterThan(3);
  }, 60_000);
});

const waiting = async (r: Rig) => (await adsOrderWatch(r.records,
  async () => [ORDER]).facts(C))[0]!.waiting;

async function ticks(r: Rig, n = 8) {
  for (let h = 0; h < n; h++) await r.tick(at(h * 12));
}

describe("a link or a plan failing on our side", () => {
  it("has one row, closed when it works; nobody waits on the client",
    async () => {
      const r = rig();
      const real = r.ports.accounts.linked;
      r.ports.accounts.linked = async () => { throw new Error("down"); };
      await r.pay();
      await ticks(r);
      expect((await open(r)).map((x) => x.subject))
        .toEqual([`ads-ask link ${ORDER}`]);
      expect(await waiting(r)).toBe(false);
      r.ports.accounts.linked = real;
      r.st.linked = [own("meta"), own("tiktok")];
      await r.tick(at(200));
      expect(await open(r)).toEqual([]);
    });

  it("the client's days count from when the link was first asked for",
    async () => {
      const r = rig();
      const real = r.ports.accounts.linked;
      r.ports.accounts.linked = async () => { throw new Error("down"); };
      await r.pay();
      await ticks(r);
      r.ports.accounts.linked = real;
      r.st.linked = [];
      const back = at(35 * 24);
      await r.tick(back);
      const [f] = await adsOrderWatch(r.records, async () => [ORDER])
        .facts(C);
      expect(f).toMatchObject({ waiting: true, waitingSince: back,
        lastClientActionAt: back });
    });

  it("time we were down after asking is none of the client's days",
    async () => {
      const r = rig();
      r.st.linked = [];
      await r.pay();
      await r.tick(START);
      const real = r.ports.accounts.linked;
      r.ports.accounts.linked = async () => { throw new Error("down"); };
      await ticks(r);
      r.ports.accounts.linked = real;
      const back = at(35 * 24);
      await r.tick(back);
      const [f] = await adsOrderWatch(r.records, async () => [ORDER])
        .facts(C);
      expect(f).toMatchObject({ waiting: true, waitingSince: back });
      // and it holds there while nothing of ours fails again
      await r.tick(at(36 * 24));
      const [later] = await adsOrderWatch(r.records, async () => [ORDER])
        .facts(C);
      expect(later).toMatchObject({ waitingSince: back });
    });

  it("a short outage takes only its own time from the client's days",
    async () => {
      const r = rig();
      r.st.linked = [];
      await r.pay();
      await r.tick(START);
      const real = r.ports.accounts.linked;
      // down for one day, 25 days after the question
      r.ports.accounts.linked = async () => { throw new Error("down"); };
      await r.tick(at(25 * 24));
      r.ports.accounts.linked = real;
      await r.tick(at(26 * 24));
      const [f] = await adsOrderWatch(r.records, async () => [ORDER])
        .facts(C);
      // counted from a day later; the day we asked is still that day
      expect(f).toMatchObject({ waiting: true, waitingSince: at(24),
        askedAt: START });
    });

  it("a plan with no specialist joined has its row too", async () => {
    const r = rig({ form: { ...FORM, platforms: [{ platform: "youtube",
      adAccount: null }] } as never });
    r.st.linked = [own("youtube")];
    await r.pay();
    await ticks(r);
    expect((await open(r)).map((x) => x.subject))
      .toEqual([`ads-ask plan ${ORDER}`]);
    expect(await waiting(r)).toBe(false);
  });

  it("waits on the client only for what was put to them", async () => {
    const r = rig();
    await r.pay();
    await r.tick(at(0));
    expect(await waiting(r)).toBe(true);
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(1));
    expect(await waiting(r)).toBe(true);
    r.ports.preview.rewrite = async () => { throw new Error("no"); };
    r.act({ kind: "revise", creative: "cr-meta", note: "a", at: at(2) });
    await r.yes("cr-tiktok");
    await r.tick(at(3));
    expect(await waiting(r)).toBe(false);
  });
});
