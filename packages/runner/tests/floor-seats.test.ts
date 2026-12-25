// The checker is metered in the same job and counted against the same
// cap as the writer (LEDGER 4mm, 4mq): held at its ceiling before the
// call, a line with the reported cost after it.
import { barLines } from "./with-order";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { MarketingCouncilMember } from "@payroll/marketing/marketing";
import { readUsage } from "../../../tools/lib/usage.mjs";
import { marketingMeteredSeat } from "../src/floor-seats";

const OLD = process.env["MF_JOBS_ROOT"];
afterEach(() => {
  if (OLD === undefined) delete process.env["MF_JOBS_ROOT"];
  else process.env["MF_JOBS_ROOT"] = OLD;
});

function job(capUsd: number) {
  const root = mkdtempSync(path.join(tmpdir(), "floor-seat-"));
  const dir = path.join(root, "internal", "INT-floor-seat");
  mkdirSync(path.join(dir, "order-file"), { recursive: true });
  writeFileSync(path.join(dir, "order-file", "cap.json"),
    JSON.stringify({ capUsd }));
  process.env["MF_JOBS_ROOT"] = root;
  return path.join(dir, "usage.jsonl");
}
// One line a call: a pending line that an answer line closed is left
// out (the write-ahead of LEDGER 4mm).
const lines = (f: string) => readUsage(path.dirname(f)) as
  Record<string, unknown>[];

const inner = (cost: number, vendor = "anthropic"):
  MarketingCouncilMember & { n: number; sent: string } => {
  const m = { n: 0, id: "c", vendor, model: "claude-sonnet-5-6", sent: "",
    async ask(a: { system: string }) {
      m.n += 1; m.sent = a.system;
      return { text: `ok${barLines(a.system)}`, costUsd: cost }; } };
  return m;
};
const ask = (usd?: number) => ({ phase: "review" as const, system: "s",
  prompt: "p", signal: new AbortController().signal,
  ...(usd === undefined ? {} : { maxCostUsd: usd }) });
const seat = (m: MarketingCouncilMember) => marketingMeteredSeat(m, {
  job: "INT-floor-seat", step: "floor-check", role: "web-developer",
  service: "website",
  estimateUsd: 0.5 });

describe("the metered checker seat", () => {
  it("sends the seat the sector bar, and takes its lines off", async () => {
    job(5);
    const m = inner(0.1);
    const a = await seat(m).ask(ask());
    expect(m.sent).toContain("## The sector bar of this order");
    expect(a.text).toBe("ok");
  });
  it("adds a line with the reported cost, under the job and role", async () => {
    const f = job(5);
    const m = inner(0.37);
    const a = await seat(m).ask(ask());
    expect(a).toEqual({ text: "ok", costUsd: 0.37 });
    const [l] = lines(f);
    expect(l).toMatchObject({ job: "INT-floor-seat", step: "floor-check",
      role: "web-developer", provider: "anthropic",
      model: "claude-sonnet-5-6", costUsd: 0.37, outcome: "ok" });
  });
  it("is held against the one cap at its ceiling before it is called",
    async () => {
      const f = job(1);
      const m = inner(0.4, "google"); // Claude has no cap (LEDGER 4nd)
      const s = seat(m);
      await s.ask(ask(0.6));
      await expect(s.ask(ask(0.7))).rejects.toThrow(/cap/);
      expect(m.n).toBe(1);
      expect(lines(f)).toHaveLength(1);
    });
  it("counts what the writer spent in the same job", async () => {
    const f = job(1);
    writeFileSync(f, `${JSON.stringify({ at: "x", job: "INT-floor-seat",
      order: null, step: "council", role: "creative-director",
      provider: "google", model: "gemini-4-neon", units: {}, kind: "models",
      priceTable: "t", priceRows: [], costUsd: 0.8, estimateUsd: 0.8,
      basis: "reported", outcome: "ok", status: 200, requestId: "r" })}\n`);
    const m = inner(0.1, "google");
    await expect(seat(m).ask(ask(0.3))).rejects.toThrow(/cap/);
    expect(m.n).toBe(0);
  });
  it("is not held to the cap when it is Claude (LEDGER 4nd)", async () => {
    const f = job(0.5);
    const m = inner(0.4);
    const s = seat(m);
    await s.ask(ask(0.6));
    await s.ask(ask(0.7));
    expect(m.n).toBe(2);
    expect(lines(f)).toHaveLength(2); // still metered and reported
  });
  it("logs a call that failed, held at its ceiling", async () => {
    const f = job(5);
    const bad: MarketingCouncilMember = { id: "c", vendor: "anthropic",
      model: "claude-sonnet-5-6", async ask() { throw new Error("no"); } };
    await expect(seat(bad).ask(ask())).rejects.toThrow("no");
    expect(lines(f)[0]).toMatchObject({ outcome: "unknown", costUsd: 0.5 });
  });
});

// The ruling seat's calls pass the door for each service sold at launch
// (4ri, 4tz), with a stand-in in place of the model.
describe("the managing director's ruling seat at the door", () => {
  const ruler = (service: string | undefined, m = inner(0.1)) =>
    marketingMeteredSeat(m, { job: "INT-floor-seat", step: "floor-rule",
      role: "managing-director", service, estimateUsd: 0.5 });

  it.each(["website", "logo-and-identity", "social-content", "seo-geo",
    "social-campaigns"])("passes for %s", async (service) => {
    const f = job(5);
    const m = inner(0.1);
    const a = await ruler(service, m).ask(ask());
    expect(m.n).toBe(1);
    expect(a.text.startsWith("ok")).toBe(true);
    // only a website call carries the sector bar (5af)
    expect(m.sent.includes("## The sector bar of this order"))
      .toBe(service === "website");
    expect(lines(f)[0]).toMatchObject({ role: "managing-director",
      step: "floor-rule", outcome: "ok" });
  });
  it("is refused with no service, before the model is asked", async () => {
    job(5);
    const m = inner(0.1);
    await expect(ruler(undefined, m).ask(ask())).rejects.toThrow(/service/);
    expect(m.n).toBe(0);
  });
});
