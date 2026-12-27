// A side's no to a ruling, asserted by value: it is filed whole, the
// order stays held, and the manager who ruled holds the task to answer it.
import { expect } from "vitest";
import { marketingTalkHold } from "../../../src/marketing";
import type { MarketingStore } from "../../../src/marketing/ports/store";

export async function filedNo(store: MarketingStore, client: string,
  id: string, by: string, words: string,
  reply: unknown): Promise<void> {
  expect(reply).toMatchObject({ ok: true });
  const got = await store.get(client, "consult", id);
  if (!got.ok) throw new Error(got.message);
  const t = got.record;
  expect(t.turns!.at(-1)).toMatchObject({ by, kind: "again", text: words });
  expect(t.state).toBe("answered");
  const task = await store.get(client, "task", t.consultTask);
  expect(task.ok && [task.record.agent, task.record.state])
    .toEqual([t.ruler, "queued"]);
  expect(await marketingTalkHold(store, client)).toContain(`${id} (`);
}
