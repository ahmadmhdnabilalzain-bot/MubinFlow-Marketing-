// A client whose order file a step holds is left for the next pass: the
// delivery never waits for it, and every other client's goes on.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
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

describe("a file taken between the pass's look and its mark", () => {
  it("is not written then, and the next pass marks it", async () => {
    const h = await host(await freshDb());
    vi.spyOn(h.ports.store, "operatorViewClientIds")
      .mockResolvedValue({ ok: true, clients: [CLIENT] } as never);
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "dl-")),
      "order.json");
    fs.writeFileSync(file, "{}");
    const builds = path.join(path.dirname(file), "served");
    fs.mkdirSync(path.join(builds, "j-1"), { recursive: true });
    fs.writeFileSync(path.join(builds, "j-1", "index.html"), "<p>a</p>");
    // the zip went out before: the order still waits to say so
    await h.db.query("insert into host_kv values ('runner-done', "
      + `'deliver:${CLIENT}:J-1', '1', '2026-12-07T09:00:00Z')`);
    let free!: () => void, step: Promise<unknown> | undefined;
    const shut = new Promise<void>((r) => { free = r; });
    const tools = { picks: () => ({}), jobNumberOf: () => "J-1",
      port: () => ({ orders: async () => ["o1"],
        state: async () => ({ step: "hosting" }) }) };
    // a step takes the file at the pass's last look before the mark
    const db = { ...h.db, query: async (q: string, p?: unknown[]) => {
      if (q.includes("'runner-done'") && step === undefined) {
        await new Promise<void>((taken) => {
          step = underOrderFile(h.db, CLIENT, () => {
            taken();
            return shut;
          });
        });
      }
      return h.db.query(q, p as never);
    } };
    const due = () => deliverDue({ ...h, db } as never, {
      files: () => ({ o1: file }), flow: {}, tools: tools as never,
      builds, deliver: async () => ({ ok: true }) });
    await due();
    expect(step, "the pass reached its mark").toBeDefined();
    expect(fs.readFileSync(file, "utf8")).toBe("{}");
    free();
    await step;
    await due();
    expect(fs.readFileSync(file, "utf8")).toContain("delivered");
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
