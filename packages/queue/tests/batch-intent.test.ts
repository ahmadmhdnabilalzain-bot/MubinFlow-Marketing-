// A process that dies after the provider takes a batch and before the id
// is saved: the earlier batch is found and read; no second one is sent.
import { describe, expect, it } from "vitest";
import {
  meteredSession, pgBatchKeep, priceTable, type BatchHttp, type BatchKeep,
} from "../src";
import { freshQueue } from "./kit";
import { request, rig, usage } from "./metered-kit";

const msg = { stop_reason: "end_turn", usage,
  content: [{ type: "text", text: "clusters" }] };
type Made = { id: string; custom: string; created_at: string };

/** A provider that keeps what it was sent, and lists it newest first. */
function provider() {
  const made: Made[] = [];
  const state = { ended: true, listDown: false, refuse: 0 };
  const ok = (b: unknown) => ({ status: 200, body: JSON.stringify(b) });
  const of = (b: Made) => ({ id: b.id, created_at: b.created_at,
    processing_status: state.ended ? "ended" : "in_progress",
    request_counts: { processing: state.ended ? 0 : 1,
      succeeded: state.ended ? 1 : 0, errored: 0, canceled: 0,
      expired: 0 } });
  const http: BatchHttp = async (q) => {
    if (q.method === "POST") {
      if (state.refuse) {
        const status = state.refuse;
        state.refuse = 0;
        return { status, body: "" };
      }
      const b = { id: `msgbatch_0${made.length + 1}`, custom: JSON.parse(
        q.body!).requests[0].custom_id as string,
      created_at: new Date().toISOString() };
      made.push(b);
      return ok({ id: b.id });
    }
    const u = new URL(q.url);
    if (u.pathname.endsWith("/batches")) {
      return state.listDown ? { status: 500, body: "" }
        : ok({ data: [...made].reverse().map(of), has_more: false });
    }
    const parts = u.pathname.split("/");
    const b = made.find((x) => parts.includes(x.id))!;
    if (parts.at(-1) === "results") {
      return ok({ custom_id: b.custom, result: { type: "succeeded",
        message: msg } });
    }
    return ok(of(b));
  };
  return { http, made, state };
}

async function session(p: ReturnType<typeof provider>, keep: BatchKeep) {
  return meteredSession({ ...await rig(), holder: "operator",
    prices: priceTable(), today: () => "2026-12-08", sleep: async () => {},
    http: async () => { throw new Error("no live call expected"); },
    batch: { http: p.http, everyMs: 0, looks: 3, keep } });
}
const req = () => request({ tools: [], native: [], batch: true,
  runKey: "task-9" }).r;

/** The keep of a process that dies as it saves the batch's id. */
const diesSaving = (k: BatchKeep): BatchKeep => ({ ...k,
  put: async (key, id) => {
    if (id.startsWith("msgbatch_")) throw new Error("the process ends");
    await k.put(key, id);
  } });

async function crashed() {
  const db = await freshQueue(), p = provider(), keep = pgBatchKeep(db);
  await expect((await session(p, diesSaving(keep))).run(req()))
    .rejects.toThrow("the process ends");
  return { p, keep };
}

describe("a crash between the batch taken and its id saved", () => {
  it("finds the earlier batch and sends no second", async () => {
    const { p, keep } = await crashed();
    const got = await (await session(p, keep)).run(req());
    expect(got).toMatchObject({ reason: "finished", batch: true });
    expect(p.made).toHaveLength(1);
  });
  it("sends nothing while the earlier one may still be it", async () => {
    const { p, keep } = await crashed();
    p.state.ended = false;
    const got = await (await session(p, keep)).run(req());
    expect(got).toMatchObject({ reason: "error" });
    expect(p.made).toHaveLength(1);
  });
  it("sends nothing while the list cannot be read", async () => {
    const { p, keep } = await crashed();
    p.state.listDown = true;
    const got = await (await session(p, keep)).run(req());
    expect(got).toMatchObject({ reason: "error" });
    expect(p.made).toHaveLength(1);
  });
  it("sends again once the provider plainly refused", async () => {
    const db = await freshQueue(), p = provider(), keep = pgBatchKeep(db);
    p.state.refuse = 400;
    await (await session(p, keep)).run(req());
    p.state.listDown = true;
    const got = await (await session(p, keep)).run(req());
    expect(got).toMatchObject({ reason: "finished" });
    expect(p.made).toHaveLength(1);
  });
});
