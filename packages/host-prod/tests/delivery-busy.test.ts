// A client whose order file a step holds is left for the next pass: the
// delivery never waits for it, and every other client's goes on.
import { describe, expect, it, vi } from "vitest";
import { deliverDue } from "../src/deliver-due";
import { eachFreeClient, underOrderFile }
  from "../src/order-file-lock";
import { serviceHost } from "../src/service-host";
import { CLIENT, OTHER, freshDb, host } from "./kit";

describe("delivery beside a held order file", () => {
  it("skips the busy client, and takes it next time", async () => {
    const h = await host(await freshDb());
    vi.spyOn(h.ports.store, "operatorViewClientIds")
      .mockResolvedValue({ ok: true, clients: [CLIENT, OTHER] } as never);
    const asked: string[] = [];
    const tools = { picks: () => ({}), port: (c: string) => ({
      orders: async () => ["o1"],
      state: async () => { asked.push(c); return { step: "build" }; } }) };
    const due = () => deliverDue(h, { files: () => ({}), flow: {},
      tools: tools as never, builds: "",
      deliver: async () => ({ ok: true }) });
    let free!: () => void;
    const shut = new Promise<void>((r) => { free = r; });
    let taken!: () => void;
    const held = new Promise<void>((r) => { taken = r; });
    const step = underOrderFile(h.db, CLIENT, () => { taken(); return shut; });
    await held;
    const first = await Promise.race([due().then(() => "done"),
      new Promise((r) => setTimeout(() => r("waited"), 3000))]);
    expect(first).toBe("done");
    expect(asked).toEqual([OTHER]);
    free();
    await step;
    await due();
    expect(asked).toEqual([OTHER, CLIENT, OTHER]);
  });
});

describe("the host's word to the walk", () => {
  it("says a client is busy only while its file is held", async () => {
    const h = await host(await freshDb());
    const sh = serviceHost(h);
    expect(await sh.fileBusy!(CLIENT)).toBe(false);
    await underOrderFile(h.db, CLIENT, async () => {
      expect(await sh.fileBusy!(CLIENT)).toBe(true);
      expect(await sh.fileBusy!(OTHER)).toBe(false);
    });
    expect(await sh.fileBusy!(CLIENT)).toBe(false);
  });
});

describe("a pass over the clients", () => {
  it("leaves the held one out and waits for none", async () => {
    const h = await host(await freshDb());
    const seen: string[] = [];
    await underOrderFile(h.db, CLIENT, () => eachFreeClient(h.db,
      [CLIENT, OTHER], async (c) => { seen.push(c); }));
    expect(seen).toEqual([OTHER]);
  });
});
