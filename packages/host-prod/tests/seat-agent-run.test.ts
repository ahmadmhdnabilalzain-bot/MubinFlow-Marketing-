// An agent run of each service through the host's own queue handler,
// the real door, the server's own environment (no MF_ORDER_FILE).
import {
  mkdirSync, mkdtempSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { RunContext } from "@payroll/marketing-queue";
import { ensureJobFolder } from "../src/job-usage";
import { freshDb, host } from "./kit";
import { paidOrder, signBrief } from "./seat-order";

/** No road here takes more from a vendor in the middle of its run. */
const ctx: RunContext = { more: async () => {
  throw new Error("nothing more is taken here");
} };

const sdk = vi.hoisted(() => ({ ran: 0 }));
vi.mock("../../runner/node_modules/@anthropic-ai/claude-agent-sdk/sdk.mjs",
  () => ({ tool: () => ({}), createSdkMcpServer: () => ({}),
    query: (a: { options: { model: string } }) => ({ close() {},
      async *[Symbol.asyncIterator]() {
        sdk.ran += 1;
        yield { type: "result", subtype: "success", total_cost_usd: 0.001,
          result: "done", usage: {},
          modelUsage: { [a.options.model]: {} } };
      } }) }));

const box = mkdtempSync(path.join(tmpdir(), "seat-agent-run-"));
const jobs = path.join(box, "jobs");
const orders = path.join(box, "orders");
const kept = { ...process.env };
const CLIENT = "walk-client";

beforeAll(() => {
  for (const k of ["MF_USAGE_SERVICE", "MF_ORDER_FILE", "MF_USAGE_ORDER",
    "MF_USAGE_JOB"]) delete process.env[k];
  Object.assign(process.env, { MF_JOBS_ROOT: jobs,
    MARKETING_ORDERS_DIR: orders });
  mkdirSync(path.join(orders, CLIENT), { recursive: true });
});
afterAll(() => {
  process.env = kept;
  rmSync(box, { recursive: true, force: true });
});

const orderFile = () => path.join(orders, CLIENT, "order.json");

async function agentRun(service: string, agent: string, artifact: string,
  times = 1) {
  const h = await host(await freshDb(), {}, { jobs: { root: jobs } });
  const order = `${CLIENT}-${service}`, job = "C-0002-J001";
  await paidOrder(h, { client: CLIENT, order, job, service,
    doc: "client-brief" });
  signBrief(jobs, order);
  await ensureJobFolder(h.ports.store, jobs, CLIENT, job);
  const task = { client: CLIENT, jobNumber: job, agent, artifact,
    id: "1c0b5c58-0a1d-4c1e-8f3a-444444444444", step: "make",
    todo: "Make it.", builtFrom: [], version: 1, state: "queued",
    createdAt: h.time.iso(), period: "2026-12-08-1d" };
  const out: unknown[] = [];
  for (let i = 0; i < times; i++) {
    out.push(await h.queue.handlers["agent-run"]!.run({ client: CLIENT,
      payload: { task } } as never, ctx).catch((e: Error) => e.message));
  }
  const rows = await h.ports.store.list(CLIENT, "alarm");
  await h.close();
  return { out, rows: rows.ok ? rows.records.map((r) => r.record) : [] };
}

describe("an agent run reaches its seat", () => {
  for (const [service, agent, artifact] of [
    ["logo-identity", "logo-designer", "logo-routes"],
    ["organic-social", "copywriter", "copy-deliverable"],
    ["search-optimisation", "seo-specialist", "keyword-map"],
    ["paid-social", "ppc-specialist", "campaign-build"]] as const) {
    it(`for ${service}`, async () => {
      const before = sdk.ran;
      const { out } = await agentRun(service, agent, artifact);
      expect(out[0]).toMatchObject({ result: { run: { state: "done" } } });
      expect(sdk.ran).toBeGreaterThan(before);
    }, 200_000);
  }
  it("a website order with no order file: one team row", async () => {
    rmSync(orderFile(), { force: true });
    const before = sdk.ran;
    const got = await agentRun("website", "web-developer",
      "website-build", 3);
    expect(sdk.ran).toBe(before);
    expect(got.rows).toHaveLength(1);
  }, 200_000);
  it("a website order with its order file reaches", async () => {
    writeFileSync(orderFile(), JSON.stringify({ sector: "restaurant" }));
    const before = sdk.ran;
    await agentRun("website", "web-developer", "website-build");
    expect(sdk.ran).toBeGreaterThan(before);
  }, 200_000);
});
