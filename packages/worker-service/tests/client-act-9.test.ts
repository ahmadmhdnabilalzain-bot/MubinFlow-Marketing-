// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { logoAct } from "../src/logo-acts";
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
