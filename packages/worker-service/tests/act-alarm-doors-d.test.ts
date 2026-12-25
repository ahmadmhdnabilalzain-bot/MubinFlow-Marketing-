// An "act <task>" alarm has two doors, the account manager's tool and the
// worker service. Both place the maker's task again, with the whole answer,
// once.
import { describe, expect, it } from "vitest";
import { CLIENT, runFor } from
  "../../marketing/tests/marketing/services/m2a-kit";
import { refused } from
  "../../marketing/tests/marketing/services/refused-kit";
import { call, talkOf, type Rig } from
  "../../marketing/tests/marketing/services/talk-kit";
import { answerAlarm } from "../src";

const WORDS = `Do it now. ${"The price must be said plainly. ".repeat(15)}`
  + "That is the whole of it.";

/** The maker's task cancelled, so the account manager was told. */
async function told() {
  const { r, id } = await refused();
  const first = (await talkOf(r, id)).consultTask;
  const pm = await runFor(r, "project-manager", "start", "project-plan");
  const c = await call(pm.host, "task_update",
    { task: first, status: "cancelled", note: "Not this week." });
  expect(c.ok, c.message).toBe(true);
  return { r, id, first, subject: `act ${first}` };
}

type Door = (r: Rig, subject: string) => Promise<boolean>;
const worker: Door = (r, subject) => answerAlarm(
  { store: r.ports.store,
    now: async () => "2026-12-21T09:00:00.000Z" } as never,
  CLIENT, "talk-held", subject, { kind: "action", words: WORDS });
const tool: Door = async (r, subject) => {
  const am = await runFor(r, "account-manager", "start", "client-update");
  return (await call(am.host, "alarm_answer", { kind: "talk-held", subject,
    answer: { kind: "action", words: WORDS } })).ok;
};

describe.each([["worker service", worker], ["account manager's tool", tool]])(
  "the %s door", (_name, door) => {
    it("places the maker's task again, once, with the whole answer",
      async () => {
        const { r, id, first, subject } = await told();
        expect(await door(r, subject)).toBe(true);
        const next = (await talkOf(r, id)).consultTask;
        expect(next).not.toBe(first);
        const task = await r.ports.store.get(CLIENT, "task", next);
        expect(task.ok && task.record.state).toBe("queued");
        expect(task.ok && task.record.todo).toContain(WORDS);
        expect(await door(r, subject)).toBe(false);
        expect((await talkOf(r, id)).consultTask).toBe(next);
      });
  });
