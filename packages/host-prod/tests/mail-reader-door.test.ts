// A mail that states a sum is read through the real reader and the real
// usage door (LEDGER 5ca, 4kg): the read carries the job, role and
// service of the mail. The model session is a stand-in: no paid call.
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  marketingUseMailReader, queueClientMessage,
} from "@payroll/marketing-worker-service";
import {
  doorSession, newStats, runnerMailReader, type ModelSession,
} from "@payroll/marketing-runner";

const sent: string[] = [];
const standIn: ModelSession = { run: async (r) => {
  sent.push(r.first);
  await r.dispatch("reading", { ok: true, lost: false, reason: "",
    words: "The sum is the client's own budget." });
  return { reason: "end_turn", costMicros: 0, turns: 1, usage: {} } as never;
} };
const records = () => {
  const m = new Map<string, unknown>();
  return { get: async (c: string, k: string) => m.get(`${c}/${k}`),
    put: async (c: string, k: string, v: unknown) => {
      m.set(`${c}/${k}`, v); }, list: async () => [] };
};
const host = { ports: { store: { list: async () => ({ ok: true,
  records: [] }), get: async () => ({ ok: false }) },
  notify: { put: async () => ({ ok: true }) } } };
const mail = (client: string, key: string) => queueClientMessage(
  { host, records: records() } as never, { client, key, kind: "stage",
    at: "2026-12-08T09:00:00.000Z", en: "Your ad budget is AED 3,000.",
    ar: "ميزانية إعلانك 3,000 درهم." });

function root() {
  const dir = mkdtempSync(path.join(tmpdir(), "mail-jobs-"));
  vi.stubEnv("MF_JOBS_ROOT", dir);
  marketingUseMailReader(runnerMailReader({ root: dir,
    session: doorSession(standIn, { estimateUsd: 0.12 }),
    limits: { maxTurns: 4, maxSeconds: 60, maxCostMicros: 150_000 } },
  newStats()));
  return dir;
}

describe("the mail reader behind the usage door", () => {
  afterEach(() => { marketingUseMailReader(undefined);
    vi.unstubAllEnvs(); sent.length = 0; });

  it("reads under the client's mail job, with the mail's role and service",
    async () => {
      const dir = root();
      await expect(mail("demo-bakery", "ads/o1/plan"))
        .resolves.toBe(true);
      const job = path.join(dir, "internal", "INT-mail-demo-bakery");
      const lines = readdirSync(job).filter((f) => f.endsWith(".jsonl"))
        .flatMap((f) => readFileSync(path.join(job, f), "utf8").trim()
          .split("\n").map((l) => JSON.parse(l)));
      expect(lines.at(-1)).toMatchObject({ role: "account-manager",
        // the door's own name for paid social
        service: "social-campaigns", outcome: "ok" });
      // the number is for the meter: the model is shown only the mail
      expect(sent[0]).not.toContain("INT-mail");
    });

  it.each(["ads-preview/o1/x", "google-ads/x", "search/o1/x",
    "logo/o1/x", "schedule/x", "social/x", "order/x", "pacing/x"])(
    "passes the door for the mail %s", async (key) => {
      root();
      await expect(mail("demo-bakery", key)).resolves.toBe(true);
      expect(sent).toHaveLength(2);
    });

  it("refuses by name a mail with no number, and never reads it",
    async () => {
      root();
      await expect(mail("", "ads/o1/plan"))
        .rejects.toThrow(/ads\/o1\/plan.*no job number/);
      expect(sent).toEqual([]);
    });
});
