// A cancelled consult task asks the opener to confirm. If the opener's
// own run ends without doing so, the opener is given a new task.
import { marketingTalkWaits } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { marketingTalksTakeUp }
  from "../../../src/marketing/services/talks-take-up";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";
import { call, talkOf } from "./talk-kit";

const AT = "2026-12-06T09:00:00.000Z";

describe("after a cancelled consult task", () => {
  it("an opener that ended without confirming is asked again",
    async () => {
      const r = await m2aRig();
      const h = await runFor(r, "copywriter", "start", "copy-deliverable");
      const a = await call(h.host, "escalate", { to: "creative-director",
        reason: "conflict", summary: "Two rules disagree.",
        urgent: false });
      const id = a.output.talk as string;
      const pm = await runFor(r, "project-manager", "start",
        "project-plan");
      const c = await call(pm.host, "task_update",
        { task: id, status: "cancelled", note: "not needed" });
      expect(c.ok, c.message).toBe(true);
      const was = await talkOf(r, id);
      const store = r.ports.store;
      const run = await store.get(CLIENT, "task", was.askerTask!);
      if (!run.ok) throw new Error(run.message);
      await store.replace(CLIENT, "task",
        { ...run.record, state: "done" }, run.version);
      expect(await marketingTalksTakeUp(store, CLIENT, AT)).toBe(1);
      const talk = await talkOf(r, id);
      expect(marketingTalkWaits(talk)).toEqual(["copywriter"]);
      const next = await store.get(CLIENT, "task", talk.askerTask!);
      expect(next.ok && [next.record.agent, next.record.artifact,
        next.record.state]).toEqual(["copywriter", "consult", "queued"]);
    });
});
