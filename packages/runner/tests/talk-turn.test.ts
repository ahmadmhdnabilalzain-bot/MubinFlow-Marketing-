// A talk turn that may run unpaid is shown the talk's own tools and no
// other: nothing that makes, renders or searches.
import path from "node:path";
import { describe, expect, it } from "vitest";
import { toolNamesFor } from "../src/subsets";

const ROOT = path.resolve(import.meta.dirname, "../../..");

describe("the tools of a talk turn", () => {
  it.each(["managing-director", "account-manager", "client-onboarding"])(
    "%s gets the talk's moves only", (agent) => {
      expect([...toolNamesFor(ROOT, agent, { artifact: "consult" as never,
        step: "loop-talk-turn" })].sort()).toEqual(["artifact_read",
        "consult_answer", "talk_close", "task_update"]);
    });
});
