// A version made after the client sent one back is signed only by one who
// has their words and says the change is made.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingEnsureTask,
} from "../../../src/marketing/services/orchestrator-tasks";
import { CLIENT, PERIOD, m2aRig, runFor, storeDoc } from "./m2a-kit";

const ART = "marketing-strategy";
const WORDS = "move the offer to the second week ZZWORDS";

async function world() {
  const r = await m2aRig();
  await storeDoc(r, ART, 2, "in-review");
  const all = await r.ports.store.list(CLIENT, "document",
    (d) => d.envelope.artifact === ART);
  const doc = (all.ok ? all.records : [])[0]!.record;
  const w = await r.ports.store.create(CLIENT, "client-change", {
    id: "11111111-1111-4111-8111-111111111111", client: CLIENT,
    by: { userId: "u-owner-1", name: "Sam Owner", role: "client-owner" },
    about: { type: "document", artifact: ART, version: 1,
      ...doc.period ? { period: doc.period } : {} }, wordsData: WORDS,
    at: "2026-12-06T09:00:00.000Z" } as never);
  if (!w.ok) throw new Error(w.message);
  const decide = async (more: object) => {
    const { host } = await runFor(r, "account-manager", "sign-off", ART, 2);
    return await host.call("signoff_decide", { client: CLIENT,
      ref: { artifact: ART, version: 2 }, kind: "sign-off",
      decision: "pass", openItems: [], ...more }) as
      { ok: boolean; message?: string };
  };
  return { r, decide };
}

describe("a sign-off of an answer to the client", () => {
  it("has the client's words in its task", async () => {
    const { r } = await world();
    const step = { kind: "sign-off", artifact: ART, version: 2,
      period: PERIOD, by: "account-manager" };
    const out = await marketingEnsureTask(r.ports.store, CLIENT,
      step as never, { client: CLIENT, period: PERIOD, have: [],
        docs: [] } as never, "2026-12-06T09:00:00.000Z");
    const todo = out.ok && out.outcome.kind === "run"
      ? out.outcome.task.todo : "";
    expect(todo).toContain(WORDS);
    expect(todo).toContain("changeMade");
  });

  it("is not passed without saying the change is made", async () => {
    const { decide } = await world();
    const silent = await decide({});
    expect(silent.ok).toBe(false);
    expect(silent.message).toContain(WORDS);
    expect((await decide({ changeMade: false })).ok).toBe(false);
    const yes = await decide({ changeMade: true });
    expect(yes.message ?? "").not.toContain(WORDS);
  });

  it("silent: asked again, then held with one row", async () => {
    const { r } = await world();
    const store = r.ports.store;
    const step = { kind: "sign-off", artifact: ART, version: 2,
      period: PERIOD, by: "account-manager" };
    const next = async () => {
      const out = await marketingEnsureTask(store, CLIENT, step as never,
        { client: CLIENT, period: PERIOD, have: [], docs: [] } as never,
        "2026-12-06T09:00:00.000Z");
      if (!out.ok) throw new Error(out.message);
      return out.outcome;
    };
    const first = await next();
    const id = first.kind === "run" ? first.task.id : "";
    const ran = async (n: number) => {
      const t = await store.get(CLIENT, "task", id);
      if (!t.ok) throw new Error(t.message);
      await store.replace(CLIENT, "task", { ...t.record, state: "done" },
        t.version);
      await store.create(CLIENT, "agent-run", { id: randomUUID(),
        client: CLIENT, task: id, agent: "account-manager", model: "none",
        state: "done", usage: { inputTokens: 0, outputTokens: 0,
          cachedTokens: 0 }, actualCost: 0, errorData: `${n}`,
        startedAt: "2026-12-06T09:00:00.000Z",
        endedAt: "2026-12-06T09:00:00.000Z" } as never);
    };
    await ran(1);
    expect((await next()).kind).toBe("run");
    await ran(2);
    expect((await next()).kind).toBe("stopped");
    const rows = await store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("held "));
    expect(rows.ok && rows.records).toHaveLength(1);
  });
});
