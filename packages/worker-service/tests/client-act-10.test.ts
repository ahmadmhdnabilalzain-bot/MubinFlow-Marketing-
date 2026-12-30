// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { logoAct } from "../src/logo-acts";
import { iso, quietMaker, rig, signed, five, T0 }
  from "./client-act-logo-kit";

it("two waiting feedbacks are made once, both", async () => {
  const r = rig([...signed, five()]);
  const q = quietMaker();
  r.makers.adjust = q.make;
  const say = (text: string) => logoAct({ records: r.records } as never,
    r.ev, "cafe", "L1", { kind: "feedback", text }, iso(T0));
  await say("rounder"); await r.tick();
  r.hours(1); await r.tick();
  q.net.down = false;
  await say("greener");
  for (let i = 0; i < 4; i++) { r.hours(8); await r.tick(); }
  expect(q.got.flat()).toEqual(["rounder", "greener"]);
});
