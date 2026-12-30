// The manager who rules a team matter reads the whole case on the ruling
// model, or is not asked at all (5dp, 5dh).
import { describe, expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkRuler, marketingTalkUnheard,
  marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import { marketingModelNow } from "@payroll/contract/ruling";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import runtime from "../../../org/runtime.json";
import { runTeamTalks } from "../src/team-talk";

const AT = "2026-12-06T09:00:00.000Z", LATER = "2026-12-06T09:10:00.000Z";
const C = "demo-bakery";

async function world(unread: boolean) {
  const store = marketingMemoryStore();
  let t = marketingTalkOpen({ id: "talk-1", client: C, n: 1,
    channel: "team-queue", opener: "arabic-editor", to: "copywriter",
    askerTask: "a1", consultTask: "c1", question: "Which line?" }, AT);
  const boss = marketingTalkRuler(t.asker, t.to);
  t = { ...t, ruler: boss };
  while (!marketingTalkWakeAt(t)) t = marketingTalkUnheard(t, boss, AT);
  await store.create(C, "consult", t);
  const list = store.list.bind(store);
  if (unread) {
    store.list = (async (c: string, of: string, ...more: never[]) =>
      of === "intake-chat" ? { ok: false, message: "down" }
        : (list as any)(c, of, ...more)) as never;
  }
  const asked: { task: string; model: string }[] = [];
  const d = { store, at: LATER, records: { get: async () => undefined,
    put: async () => {} }, host: { ports: { notify: {
    put: async () => ({ ok: true }) } } },
  seat: async () => async (r: { task: string }) => {
    asked.push({ task: r.task, model: marketingModelNow("own-model") });
    return { text: "{}" };
  } };
  await runTeamTalks(d as never, [{ key: "k1", value: { client: C,
    at: AT } }] as never);
  return asked;
}

describe("a team matter gone up", () => {
  it("is ruled on the ruling model with the whole case", async () => {
    const [first] = await world(false);
    expect(first!.model).toBe(runtime.rulingModel);
    for (const part of ["No order is tied to this.", "Which line?",
      "client"]) expect(first!.task).toContain(part);
  });
  it("is not asked while the client's words cannot be read", async () => {
    expect(await world(true)).toEqual([]);
  });
});
