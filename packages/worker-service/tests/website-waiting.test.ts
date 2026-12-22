import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { orderJobs } from "../src/website-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { plainProblems, queuedMessages } from "../src/client-messages";
import type {
  JobResult, OrderState, WebsiteOrderPorts,
} from "../src/types";
import { waitedFor } from "../src/order-waiting";

const HELD = "website-visuals: waits for the creative director's review: "
  + "judging is held by the owner (4oj)";

function rig(state: () => OrderState, more: Partial<WebsiteOrderPorts>,
  told: unknown[] = [], joined: object = {}) {
  const ports: WebsiteOrderPorts = { orders: async () => ["o1"],
    state: async () => state(), maySpend: async () => ({ ok: true }),
    run: async () => ({ ok: false, code: "not-connected",
      message: "waits" }), ...more };
  const rec = memoryRecords();
  let t = Date.parse("2026-12-07T04:00:00Z");
  const e = { records: rec, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { websiteOrders: ports, ...joined }, host: { run: {}, ports: {
      notify: { put: async (_c: string, n: unknown) => {
        told.push(n); return { ok: true }; } },
      store: { get: async () => ({ ok: false }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "website-order")!;
  const tick = (ms = 86_400_000) => orderJobs(e, row, "c",
    new Date(t += ms).toISOString(), "Asia/Dubai");
  const record = () => rec.get<{ step: string; waiting?: { who: string;
    why: string } }>("website-order", "c/o1");
  return { tick, rec, record };
}

describe("a made picture step", () => {
  const held = () => ({ step: "ready-to-judge", of: "website-visuals" });
  it("goes to its judge and waits on the owner's hold, never working",
    async () => {
      const asked: string[] = [];
      const r = rig(held, { judge: async (_c, _o, step) => {
        asked.push(step);
        return { ok: false, code: "not-connected", message: HELD };
      } });
      const out = await r.tick();
      expect(asked).toEqual(["website-visuals"]);
      expect(out.at(-1)).toMatchObject({ slot: "ready-to-judge",
        state: "held" });
      expect((await r.record())?.waiting).toEqual({ who: "owner",
        why: HELD });
      expect(await queuedMessages(r.rec)).toEqual([]);
    });
  it("moves on by itself once the judge has signed", async () => {
    let signed = false;
    const r = rig(() => signed ? { step: "approve" } : held(), {
      judge: async (): Promise<JobResult> => {
        signed = true; return { ok: true };
      } });
    await r.tick();
    expect((await r.record())?.step).toBe("approve");
    expect((await r.record())?.waiting?.who).toBe("client");
  });
  it("with no judge connected it waits on our team", async () => {
    const r = rig(held, {});
    await r.tick();
    expect((await r.record())?.waiting?.who).toBe("team");
  });
});

describe("a run that waits for its next try", () => {
  it("keeps who it waits for between the tries", async () => {
    const r = rig(() => ({ step: "website-copy-final" }), {
      run: async () => ({ ok: false, code: "not-connected",
        message: "held (4ua)" }) });
    await r.tick();
    expect((await r.record())?.waiting?.who).toBe("owner");
    await r.tick(1_000);
    expect((await r.record())?.waiting?.who).toBe("owner");
  });
});

describe("documents waiting for the client's approval", () => {
  const due = "website-brief=1,website-copy=1";
  it("tells the client once, with the page, and waits on the client",
    async () => {
      let documents = due;
      const r = rig(() => ({ step: "website-design", documents }), {});
      await r.tick();
      await r.tick();
      const asked = (await queuedMessages(r.rec)).filter((m) =>
        m.link === "/client/documents");
      expect(asked).toHaveLength(1);
      expect(plainProblems(asked[0]!.en)).toEqual([]);
      // held in English until its Arabic passes the gate
      expect(asked[0]!.ar).toBe(asked[0]!.en);
      expect((await r.record())?.waiting?.who).toBe("client");
      documents = "website-brief=2,website-copy=1";
      await r.tick();
      expect((await queuedMessages(r.rec)).filter((m) =>
        m.link === "/client/documents")).toHaveLength(2);
    });
});

describe("who an order waits for", () => {
  it.each([
    [{ step: "pick-lock", until: "2026-12-08" }, undefined, "time"],
    [{ step: "approve" }, undefined, "client"],
    [{ step: "website-design", documents: "website-copy=1" }, "x",
      "client"],
    [{ step: "ready-to-judge", of: "website-design" }, HELD, "owner"],
    [{ step: "ready-to-judge", of: "website-design" },
      "waits for changes: changes-asked", "team"],
    [{ step: "website-design" }, "website-copy: review held (4ua)",
      "owner"],
    [{ step: "website-build" }, "no maker is connected", "team"],
  ] as const)("%j %s -> %s", (st, why, who) => {
    expect(waitedFor(st, why).who).toBe(who);
  });
});

describe("a judge that asks for changes", () => {
  const step = "website-visuals";
  const at = (round: number) => () =>
    ({ step: "ready-to-judge", of: step, round });

  it("judges the remade picture again in the same run", async () => {
    let round = 1, signed = false;
    const seen: number[] = [];
    const r = rig(() => signed ? { step: "approve" } : at(round)(), {
      judge: async (): Promise<JobResult> => {
        seen.push(round);
        if (round === 1) {
          round = 2;
          return { ok: false, code: "not-connected", message: "remade" };
        }
        signed = true;
        return { ok: true };
      } });
    await r.tick();
    expect(seen).toEqual([1, 2]);
    expect((await r.record())?.step).toBe("approve");
  });

  it("goes on without a refused picture and tells the client once",
    async () => {
    const told: unknown[] = [];
    let signed = false;
    const r = rig(() => signed ? { step: "website-build" } : at(2)(), {
      judge: async () => {
        signed = true;
        return { ok: true, composed: true };
      } }, told);
    await r.tick();
    await r.tick();
    expect(told).not.toContainEqual(expect.objectContaining({
      to: { kind: "operator" } }));
    const said = (await queuedMessages(r.rec)).map((m) => m.en)
      .filter((x) => /without a picture/.test(x));
    expect(said).toHaveLength(1);
    expect((await r.record())?.step).toBe("website-build");
  });
});

describe("a website order's comments", () => {
  it("are read by its own job, with no social order joined", async () => {
    const asked: string[] = [];
    const r = rig(at(2), { judge: async () => ({ ok: true }) }, [], {
      comments: { file: async () => "", readAll: async (c: string) => {
        asked.push(c);
        return [];
      } } });
    await r.tick();
    expect(asked).toHaveLength(1);
  });
});
