// The second reading of a client's consent through the real runner and
// the host's session door, with only the model stood in: every chat it
// is asked from gets past the money door.
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { marketingReadSaid } from "@payroll/marketing/marketing";
import {
  doorSession, runnerConsentReader, type ModelSession,
} from "@payroll/marketing-runner";
import { CLIENT, freshDb, host } from "./kit";

const CHATS = ["intake-chat/website", "page/talk", "combo-chat/c1",
  "adjust-chat/C-0001-J001"];
const AT = "2026-12-20T06:00:00.000Z";

/** The model: it calls the one answer tool it is given. */
const model = (seen: string[][]): ModelSession => ({ run: async (r) => {
  const names = r.tools.map((t) => t.name);
  seen.push(names);
  const answer = r.tools.at(-1)!.name;
  await r.dispatch(answer, { pictures: [{ picture: "a".repeat(64),
    says: "not_mentioned", condition: false }], sentences: [] });
  return { reason: "finished", turns: 1, costMicros: 1000, usage: {
    inputTokens: 10, outputTokens: 10 } as never };
} });

describe("the second reader at the host's door", () => {
  it("is paid under the client's intake job from every chat", async () => {
    const jobs = mkdtempSync(path.join(tmpdir(), "jobs-"));
    vi.stubEnv("MF_JOBS_ROOT", jobs);
    const seen: string[][] = [];
    const h = await host(await freshDb(), { session: model(seen) });
    await h.ports.store.create(CLIENT, "client-consent", { client: CLIENT,
      id: "q1", kind: "picture", subject: "a".repeat(64),
      words: "May we use it?", chat: "intake-chat/website", askedAt: AT,
      after: {}, answer: "open" });
    const second = runnerConsentReader({
      root: path.resolve(import.meta.dirname, "../../.."),
      session: doorSession(h.session, { estimateUsd: 0.12,
        actions: ["client-message"] }),
      limits: { maxTurns: 4, maxSeconds: 120, maxCostMicros: 150_000 } });
    for (const [n, chat] of CHATS.entries()) {
      await marketingReadSaid({ ...h.ports, second: (i) => second(i).catch(
        (e) => { console.log(String(e)); throw e; }) }, { client: CLIENT,
        chat, at: AT, words: `thank you ${n}` });
    }
    const left = await h.ports.store.list(CLIENT, "consent-read",
      (r) => !r.done);
    expect(left.ok && left.records.length).toBe(0);
    expect(seen.length).toBe(CHATS.length);
    for (const names of seen) {
      expect(new Set(names).size).toBe(names.length);
    }
    const ledger = path.join(jobs, "internal",
      `INT-intake-${CLIENT.toLowerCase()}`, "usage.jsonl");
    expect(existsSync(ledger)).toBe(true);
    expect(readFileSync(ledger, "utf8")).toContain("consent-read");
    await h.close();
  }, 60_000);
});
