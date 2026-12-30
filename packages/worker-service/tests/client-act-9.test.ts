// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { logoAct } from "../src/logo-acts";
import { logoOrderPorts } from "../src/logo-ports";
import { iso, quietMaker, rig, signed, five, T0 }
  from "./client-act-logo-kit";

it("written feedback after a pick without words reaches the maker",
  async () => {
    const r = rig([...signed, five()]);
    const q = quietMaker();
    r.makers.adjust = q.make;
    const say = (a: { concept?: string; text?: string }) => logoAct(
      { records: r.records } as never, r.ev, "cafe", "L1",
      { kind: "feedback", ...a }, iso(T0));
    await say({ concept: "c1" }); await r.tick();
    q.net.down = false;
    r.hours(24); await r.tick();
    await say({ text: "greener" }); r.hours(1); await r.tick();
    expect(q.got.flat()).toContain("greener");
  });

it("a revision after one with no words reaches the maker", async () => {
  const at = iso(T0);
  const got: string[][] = [];
  const list = [{ kind: "revision-asked", matter: "taste", piece: "card",
    at }, { kind: "revision-made", at }, { kind: "revision-asked",
    matter: "taste", piece: "card", text: "greener", at }] as never;
  const p = logoOrderPorts({ orders: async () => ["L1"],
    list: async () => list, add: async () => undefined },
  { revise: async (_c: string, _o: string, s: string[]) => {
    got.push(s); return { ok: true }; } } as never, () => at);
  await p.run("cafe", "L1", "revise", at);
  expect(got).toEqual([["card: greener"]]);
});
