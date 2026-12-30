// A held piece has a way out: the Account Manager's answer on its row.
// The real alarm store and answer door, the real order steps.
import { marketingAnswerAlarm, marketingMemoryHost }
  from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import type { SocialPiece } from "../src/social-order-types";
import { piece, rig, stub } from "./social-order-kit";

const C = "demo-bakery";
const reel = (ok: boolean): SocialPiece => ({ ...piece("p1"),
  kind: "reel", form: "motion", files: ok ? ["p1.mp4", "p1.png"]
    : ["p1.png"], film: ok ? { file: "p1.mp4", frames: 90 }
    : { error: "the render failed" } });

/** An order whose one film fails; `again` says if a remake works. */
async function held(again: boolean, scripted = false) {
  const s = stub({}, { count: 1, perPeriod: {} });
  // a scripted reel: approved, made once, and its film failed
  s.ports.makeSet = async () => ({ ok: true, pieces: [{ ...reel(false),
    ...(scripted ? { scripting: { text: { en: "a", ar: "ب" }, edits: 0,
      status: "approved", made: true, openedAt: "", deadline: "" } } : {}),
  } as SocialPiece] });
  let remade = 0;
  s.ports.remake = async () => { remade += 1; return reel(again); };
  const r = rig(s);
  const host = marketingMemoryHost({ start: "2026-12-21T08:00:00.000Z" });
  // the records are the real store's; the run leases stay the kit's
  const st = host.ports.store;
  Object.assign((r.e as any).host.ports.store, { get: st.get.bind(st),
    list: st.list.bind(st), create: st.create.bind(st),
    replace: st.replace.bind(st) });
  const tick = async (hours = 25) => {
    r.hours(hours);
    await r.tick();
  };
  await r.tick();
  await tick();
  delete s.facts.perPeriod;
  const rows = async () => {
    const l = await host.ports.store.list(C, "alarm");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  const open = async () => (await rows()).filter((x) => !x.closedAt);
  const answer = async (a: object) => {
    const [row] = await open();
    return marketingAnswerAlarm(host.ports.store, C, "talk-held",
      row!.subject, r.now(), "account-manager",
      { kind: "action", words: "Make the film again.", ...a } as never);
  };
  const state = async () => (await r.state())!.pieces[0];
  return { s, r, tick, rows, open, answer, state,
    remade: () => remade };
}

describe("a held film's row", () => {
  it("is one, names its answers and buys nothing by itself", async () => {
    const t = await held(true);
    for (let day = 0; day < 4; day += 1) await t.tick();
    const rows = await t.open();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.subject).toContain("part-missing/p1");
    expect(rows[0]!.figures).toMatch(/goOn.*stop.*settled/);
    expect([t.remade(), t.s.calls.deliver]).toEqual([0, 0]);
  });

  it("goOn: made once more, judged, delivered once, row gone", async () => {
    const t = await held(true);
    expect(await t.answer({ goOn: true })).toEqual({ ok: true });
    for (let day = 0; day < 8; day += 1) await t.tick();
    expect([t.remade(), t.s.calls.deliver, (await t.open()).length])
      .toEqual([1, 1, 0]);
    expect(t.s.calls.senior).toBe(1);
  });

  it("goOn on a scripted video: no writer, made once", async () => {
    const t = await held(true, true);
    await t.answer({ goOn: true });
    for (let day = 0; day < 8; day += 1) await t.tick();
    expect([t.remade(), t.s.calls.repair, t.s.calls.revise,
      t.s.calls.deliver, (await t.open()).length]).toEqual([1, 0, 0, 1, 0]);
  });

  it("goOn and it fails again: one row again, one try", async () => {
    const t = await held(false);
    await t.answer({ goOn: true });
    for (let day = 0; day < 4; day += 1) await t.tick();
    expect([t.remade(), t.s.calls.deliver, (await t.open()).length,
      (await t.rows()).length]).toEqual([1, 0, 1, 1]);
  });

  it("stop: nothing bought, stays held, the row open", async () => {
    const t = await held(true);
    expect(await t.answer({ reply: { do: "stop" } })).toEqual({ ok: true });
    for (let day = 0; day < 4; day += 1) await t.tick();
    expect([t.remade(), t.s.calls.deliver, (await t.state()).status,
      (await t.open()).length]).toEqual([0, 0, "held", 1]);
  });

  it("goOn frees the paid door's part before making", async () => {
    const t = await held(true);
    const said: string[] = [];
    t.s.ports.parts = async (_c, _o, id, how) => {
      said.push(`${id} ${how} ${t.remade()}`);
      return false;
    };
    await t.answer({ goOn: true });
    await t.tick();
    expect(said).toContain("p1 free 0");
    expect(t.remade()).toBe(1);
  });

  it("the door's own row answered makes it, once", async () => {
    const t = await held(true);
    let released = true;
    t.s.ports.parts = async (_c, _o, _id, how) => {
      if (how === "free") released = false;
      return released;
    };
    for (let day = 0; day < 8; day += 1) await t.tick();
    expect([t.remade(), t.s.calls.deliver, (await t.open()).length])
      .toEqual([1, 1, 0]);
  });

  it("words alone are noted and change nothing", async () => {
    const t = await held(true);
    await t.answer({});
    await t.tick();
    expect([t.remade(), (await t.open()).length]).toEqual([0, 1]);
  });
});
