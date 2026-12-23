// A batch outlives the process that sent it: a restart looks at the
// same batch and never sends or pays again; a batch that ends errored
// or expired is asked once more, live.
import { describe, expect, it } from "vitest";
import {
  API_URL, meteredSession, pgBatchKeep, priceTable, type BatchHttp,
  type BatchKeep, type MeteredHttp,
} from "../src";
import { freshQueue } from "./kit";
import { request, rig, reply, usage } from "./metered-kit";

const msg = { stop_reason: "end_turn", usage,
  content: [{ type: "text", text: "clusters" }] };

function provider(type = "succeeded") {
  const sent = { batch: 0, live: 0 };
  let ended = false;
  const http: BatchHttp = async (q) => {
    if (q.method === "POST") {
      sent.batch += 1;
      return { status: 200, body: JSON.stringify({ id: "msgbatch_01" }) };
    }
    if (q.url.endsWith("/results")) {
      return { status: 200, body: JSON.stringify({ custom_id: "step",
        result: type === "succeeded" ? { type, message: msg }
          : { type } }) };
    }
    return { status: 200, body: JSON.stringify({ processing_status:
      ended ? "ended" : "in_progress" }) };
  };
  const live: MeteredHttp = async (q) => {
    expect(q.url).toBe(API_URL);
    sent.live += 1;
    return reply(msg);
  };
  return { http, live, sent, end: () => { ended = true; } };
}

async function session(p: ReturnType<typeof provider>, keep?: BatchKeep,
  sleep: () => Promise<void> = async () => {}) {
  return meteredSession({ ...await rig(), holder: "operator",
    prices: priceTable(), today: () => "2026-12-08", http: p.live, sleep,
    batch: { http: p.http, everyMs: 0, ...(keep ? { keep } : {}) } });
}
const req = () => request({ tools: [], native: [], batch: true,
  runKey: "task-1" }).r;

describe("a batch over a restart", () => {
  it("is looked at again, not sent again", async () => {
    const db = await freshQueue(), p = provider();
    const dies = async () => { throw new Error("the process ends"); };
    await expect((await session(p, pgBatchKeep(db), dies)).run(req()))
      .rejects.toThrow("the process ends");
    p.end();
    const got = await (await session(p, pgBatchKeep(db))).run(req());
    expect(got).toMatchObject({ reason: "finished", batch: true });
    expect(p.sent).toEqual({ batch: 1, live: 0 });
  });

  it("is kept until the result is recorded, then forgotten", async () => {
    const db = await freshQueue(), p = provider();
    p.end();
    const first = await (await session(p, pgBatchKeep(db))).run(req());
    // not yet recorded: a restart here reads the same batch
    await (await session(p, pgBatchKeep(db))).run(req());
    expect(p.sent.batch).toBe(1);
    await first.recorded!();
    await (await session(p, pgBatchKeep(db))).run(req());
    expect(p.sent.batch).toBe(2);
  });

  for (const type of ["errored", "expired"]) {
    it(`that ends ${type} is asked once more, live`, async () => {
      const p = provider(type);
      p.end();
      const got = await (await session(p,
        pgBatchKeep(await freshQueue()))).run(req());
      expect(got).toMatchObject({ reason: "finished" });
      expect(got.batch).toBeUndefined();
      expect(p.sent).toEqual({ batch: 1, live: 1 });
    });
  }

  it("is never sent with nowhere to keep its id", async () => {
    const p = provider();
    await (await session(p)).run(req());
    expect(p.sent).toEqual({ batch: 0, live: 1 });
  });
});
