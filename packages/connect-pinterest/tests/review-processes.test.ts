// Two processes on one store make one board for one key.
import { describe, expect, it } from "vitest";
import { marketingStoreLedger } from "@payroll/marketing/marketing";
import { createPinterestConnector } from "../src";
import { memoryConnections } from "../src/ctx";
import { at, CLIENT, json, link, rig, writer } from "./kit";

describe("two processes given one key", () => {
  it("make one board", async () => {
    let made = 0;
    const handlers = [at("POST", "boards", () =>
      json(201, { id: String(900 + ++made) })), ...writer().handlers];
    const connections = memoryConnections();
    let seam: any;
    const r = rig(handlers, (host) => {
      const l = marketingStoreLedger(host.ports.store);
      seam = { connections, ledger: { get: l.get, put: l.put,
        claim: l.lease }, ads: { store: host.ports.store, phase: 4 } };
      return seam;
    });
    await link(r);
    const slow = async (q: any) => {
      await new Promise((done) => setTimeout(done, 20));
      const u = new URL(q.url);
      for (const h of handlers) { const a = h(q, u); if (a) return a; }
      return json(404, {});
    };
    const make = () => createPinterestConnector({ ...seam,
      secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
      clock: r.host.ports.clock, http: slow }) as any;
    const both = await Promise.all([make(), make()].map((c) =>
      c.createBoard(r.host.capabilities.worker, CLIENT, { idempotencyKey:
        "key-board-0001", board: { name: "Breads" } })));
    expect(both.filter((x) => x.ok)).toHaveLength(1);
    expect(made).toBe(1);
  });
});
