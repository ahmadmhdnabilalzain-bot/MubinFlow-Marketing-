// A logo maker that stays silent: the client is told of the delay once,
// by the lines every service sends.
import { expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { queuedMessages } from "../src/client-messages";
import { delayFollow } from "../src/delay-lines";
import { logoAct } from "../src/logo-acts";
import { orderNet } from "../src/order-net";
import { iso, quietMaker, rig, signed, five, T0 }
  from "./client-act-logo-kit";

it("a logo maker silent for four days: the client reads of the delay",
  async () => {
    const r = rig([...signed, five()]);
    r.makers.adjust = quietMaker().make;
    const yes = async () => ({ ok: true, lease: {} });
    const store = Object.assign(marketingMemoryStore(), {
      acquireRunLease: yes, renewRunLease: yes, releaseRunLease: yes });
    Object.assign((r.e as { host: { ports: object } }).host.ports,
      { store });
    await logoAct({ records: r.records } as never, r.ev, "cafe", "L1",
      { kind: "feedback", text: "greener" }, iso(T0));
    for (let h = 1; h <= 96; h++) {
      r.hours(1);
      await r.tick();
      const at = iso(T0 + h * 3_600_000);
      await orderNet(r.e, "cafe", at);
      await delayFollow(r.e, "cafe", at);
    }
    const said = (await queuedMessages(r.records, "cafe"))
      .filter((m) => m.kind === "delay");
    expect(said.length).toBeGreaterThan(0);
    expect(new Set(said.map((m) => m.en)).size).toBe(said.length);
  });
