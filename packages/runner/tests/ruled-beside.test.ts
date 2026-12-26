// A task that carries a ruling: the seat receives the manager's words and
// the refused work whole, whatever the task record could hold.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { createRunner } from "../src";
import { ALL_SERVICES, ROOT, TASK, clock, fakeHost, scripted }
  from "./kit";

const LAST = "THE-LAST-SENTENCE stands too.";
const long = (s: string) => `${s} `.repeat(160) + LAST;

async function promptOf(words: string, said: string) {
  const store = marketingMemoryStore();
  const made = await store.create(TASK.client, "consult", {
    id: "talk-1", client: TASK.client, asker: "account-manager",
    to: TASK.agent, askerTask: "t-asker", consultTask: TASK.id, n: 1,
    question: "Is the list complete?", state: "answered", answer: words,
    answeredAt: TASK.createdAt,
    channel: "return", ruler: "managing-director", stands: false,
    askedAt: TASK.createdAt, turns: [
      { by: TASK.agent, kind: "answer", text: said, at: TASK.createdAt },
      { by: "managing-director", kind: "ruling", text: words,
        at: TASK.createdAt }] });
  expect(made.ok, made.ok ? "" : made.message).toBe(true);
  const session = scripted(async () => undefined);
  let n = 0;
  const runner = createRunner({ root: ROOT, session, clock, talks: store,
    services: ALL_SERVICES, limits: { maxTurns: 10, maxSeconds: 30,
      maxCostMicros: 5_000_000 }, sink: { event: () => undefined },
    ids: () => `00000000-0000-4000-8000-${String(n += 1)
      .padStart(12, "0")}` });
  await runner.run(TASK.client, { task: TASK, tools: fakeHost().host });
  return session.seen[0]!.first;
}

describe("the prompt of a ruled task", () => {
  it.each([["English", "Name every access.", "The list I made."],
    ["Arabic", "اذكر كل صلاحية مطلوبة.", "القائمة التي أعددتها."]])(
    "holds the words and the refused work whole, in %s",
    async (_l, rule, work) => {
      const words = long(rule);
      expect(words.length).toBeGreaterThan(2500);
      const first = await promptOf(words, long(work));
      expect(first).toContain(words);
      expect(first).toContain(long(work));
    });
});
