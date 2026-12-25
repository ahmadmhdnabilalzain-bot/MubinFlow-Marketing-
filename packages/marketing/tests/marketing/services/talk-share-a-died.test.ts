// The process dies at the hand-over: whatever was committed is all a
// restart finds. A confirmation is never on file without the work it
// confirmed: the two are one transaction.
import { describe, expect, it } from "vitest";
import { marketingToolHost } from "../../../src/marketing";
import { CLIENT, PERIOD, m2aRig, storeDoc } from "./m2a-kit";

const DOC = "creative-direction";

describe("the process dies while a hand-in files", () => {
  it("never leaves the talk confirmed and the work unfiled", async () => {
    const r = await m2aRig();
    await storeDoc(r, DOC, 1, "signed-off", { signOff: {
      by: "account-manager", date: "2026-12-06" } });
    const task = { id: crypto.randomUUID(), client: CLIENT,
      agent: "copywriter" as never, artifact: "copy-deliverable" as never,
      step: "start" as const, version: 1, todo: "Write it.",
      period: PERIOD, createdAt: "2026-12-06T09:00:00.000Z",
      state: "running" as const,
      builtFrom: [{ artifact: DOC as never, version: 1 }] };
    await r.ports.store.create(CLIENT, "task", task);
    const own = r.ports.store;
    let dead = false;
    // the process is gone right after the commit that confirms the talk
    const store = { ...own, transaction: async (c: string,
      fn: (tx: any) => Promise<any>) => {
      if (dead) throw new Error("the process died");
      let confirmed = false;
      const out = await own.transaction(c, (tx: any) => fn({ ...tx,
        replace: (...x: any[]) => {
          confirmed ||= x[1] === "consult"
            && (x[2] as any).state === "confirmed";
          return tx.replace(...x);
        } }) as never);
      dead ||= confirmed && out.ok;
      return out;
    }, replace: async (...x: any[]) => {
      if (dead) throw new Error("the process died");
      return (own.replace as any)(...x);
    } };
    const host = marketingToolHost({ ...r.ports, store: store as never },
      r.flagger, {}).forRun({ client: CLIENT, agent: task.agent,
      task: task as never, step: { kind: "start", artifact: task.artifact,
        version: 1, by: task.agent } as never });
    await host.call("task_update", { client: CLIENT, task: task.id,
      status: "done", used: [{ ref: { artifact: DOC, version: 1 },
        words: "I take its tone for the copy." }] }).catch(() => {});
    // the restart reads the store as it was left
    const talk = await own.list(CLIENT, "consult",
      (t) => t.channel === "hand-over");
    const now = await own.get(CLIENT, "task", task.id);
    if (!talk.ok || !now.ok) throw new Error("unread");
    expect(talk.records.map((t) => [t.record.state, now.record.state]))
      .toEqual([["confirmed", "done"]]);
  });
});
