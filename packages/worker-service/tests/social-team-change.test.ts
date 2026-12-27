// Our team turned down a social order's film: it goes back to its maker
// on the change road, once by itself, the words never to the client.
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { MIX1, monthRig } from "./social-month-kit";

const WHY = "the pour is out of focus";

async function world() {
  const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
  const asked: string[] = [];
  let made = 0;
  r.ports.makeVideo = async (_c, _o, p) => ({ ...p, standIn: false,
    files: [`${p.id}.mp4`], film: { file: `${p.id}.mp4` } });
  r.ports.revise = async (_c, _o, p, request) => {
    asked.push(request);
    const file = `p9-${++made}.mp4`;
    return { ...p, files: [file], film: { file } };
  };
  const turned: any[] = [];
  const st = r.store as any;
  const list = st.list.bind(st);
  st.list = async (c: string, col: string, f: (x: unknown) => boolean) =>
    col === "film-watch" ? { ok: true, records: turned.filter(f)
      .map((record) => ({ record, version: 1 })) } : list(c, col, f);
  const turnDown = (n: number) => turned.push({ verdict: "not-good",
    action: "o1/p9", file: String(n).repeat(64), words: WHY,
    at: `2026-12-2${n}T09:00:00.000Z` });
  await r.tick();
  r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
  // the other scripts close on their own; the month is then shown
  for (let i = 0; i < 6; i++) { r.hours(30); await r.tick(); }
  const p9 = async () => (await r.state())!.pieces
    .find((p) => p.id === "p9")!;
  const tick = async () => { r.hours(1); await r.tick(); };
  const row = async () => (await st.get("demo-bakery", "alarm",
    "talk-held/film order o1/p9")).record;
  return { r, asked, turnDown, p9, tick, row, st };
}

describe("a film of a social order our team turned down", () => {
  it("is changed by its maker, once, with the words", async () => {
    const w = await world();
    w.turnDown(1);
    await w.tick();
    await w.tick();
    expect(w.asked).toEqual([WHY]);
    const p = await w.p9();
    expect([p.files, p.status, p.revised ?? 0, p.request])
      .toEqual([["p9-1.mp4"], "waiting", 0, undefined]);
    expect(JSON.stringify(await w.r.msgs())).not.toContain(WHY);
    // the new film goes on the client's yes alone, and they are told why
    expect(p.awaitsYes).toBe(true);
    expect((await w.r.keys()).filter((k) => k.startsWith("p9/team:")))
      .toHaveLength(1);
  });

  it("turned down again waits on one row; goOn buys one", async () => {
    const w = await world();
    w.turnDown(1);
    await w.tick();
    w.turnDown(2);
    await w.tick();
    await w.tick();
    expect(w.asked).toHaveLength(1);
    expect(await w.row()).toMatchObject({ order: "o1" });
    expect((await w.row()).closedAt).toBeUndefined();
    expect(await marketingAnswerAlarm(w.st, "demo-bakery", "talk-held",
      "film order o1/p9", w.r.now(), "account-manager",
      { kind: "action", words: "Once more.", goOn: true }))
      .toEqual({ ok: true });
    await w.tick();
    await w.tick();
    expect(w.asked).toHaveLength(2);
    expect((await w.row()).closedAt).toBeDefined();
  });

  it("that its maker cannot make stands on a row", async () => {
    const w = await world();
    w.r.ports.revise = async () => {
      throw new Error("the model is down");
    };
    w.turnDown(1);
    for (let i = 0; i < 12; i++) { w.r.hours(30); await w.r.tick(); }
    expect((await w.row()).words).toBe(WHY);
  });

  it("of an order that takes no change stands on a row", async () => {
    const w = await world();
    const kept: any = await w.r.rec.get("social-order",
      "demo-bakery/o1");
    await w.r.rec.put("social-order", "demo-bakery/o1",
      { ...kept, done: true });
    w.turnDown(1);
    await w.tick();
    expect(w.asked).toEqual([]);
    expect((await w.row()).words).toBe(WHY);
  });
});
