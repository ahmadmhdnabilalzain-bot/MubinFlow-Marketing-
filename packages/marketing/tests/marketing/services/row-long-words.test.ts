// Long words of a client reach the manager whole: in the prompt of the
// task and on the row, never "somewhere on the record".
import { describe, expect, it } from "vitest";
import {
  marketingAlarmStepKey, marketingFigureTodo,
} from "../../../src/marketing/services/orchestrator-figures";
import { marketingSentBackRow }
  from "../../../src/marketing/services/sent-back";
import { CLIENT, rig } from "./order-pictures-rig";

const AT = "2026-12-06T09:00:00.000Z";
const long = (start: string) =>
  `${start} `.repeat(40).slice(0, 539) + " STOPITNOW";

describe("a long asking past the allowance", () => {
  it.each([long("please change the offer"), long("غيروا العرض")])(
    "is whole in the manager's prompt: %s", async (words) => {
      const t = await rig();
      const store = t.r.ports.store;
      await marketingSentBackRow(store, CLIENT, "past allowance a",
        "Past the package.", words, AT, "", true);
      const got = await store.get(CLIENT, "alarm",
        "talk-held/past allowance a");
      if (!got.ok) throw new Error(got.message);
      expect(got.record.words).toBe(words);
      expect(got.record.figures).not.toContain("in the chat");
      const todo = await marketingFigureTodo(store, CLIENT, {
        artifact: "escalation", kind: "start", version: 1,
        by: "account-manager",
        key: marketingAlarmStepKey(got.record) } as never);
      expect(todo).toContain(words);
    });
});
