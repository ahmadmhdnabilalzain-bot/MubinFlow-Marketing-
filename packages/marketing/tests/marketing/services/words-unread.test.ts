// A failed read of what the client wrote hands no work out: one row, and
// once it reads the task carries the words and the row closes by itself.
import { describe, expect, it } from "vitest";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import { CLIENT, m2aRig, PERIOD, storeDoc } from "./m2a-kit";

const WORDS = "صلحوا الإملاء بالنص";
const AT = "2026-12-06T09:00:00.000Z";

describe("the client's words cannot be read", () => {
  it("holds the task on one row, then hands it out with them", async () => {
    const r = await m2aRig();
    await storeDoc(r, "copy-deliverable", 1, "changes-requested");
    const store = r.ports.store;
    const sent = await store.create(CLIENT, "client-change", {
      id: "11111111-1111-4111-8111-111111111111", client: CLIENT,
      by: { userId: "u-owner-1", name: "Sam Owner", role: "client-owner" },
      about: { type: "document", artifact: "copy-deliverable",
        version: 1, key: "k1" },
      wordsData: WORDS, at: AT } as never);
    if (!sent.ok) throw new Error(sent.message);
    let broken = true;
    const faulty: typeof store = { ...store,
      transaction: (c, fn) => store.transaction(c, (tx) => fn({ ...tx,
        list: ((cl: string, kind: string, f?: never) =>
          broken && kind === "client-change"
            ? Promise.resolve({ ok: false, code: "failed", message: "down" })
            : tx.list(cl, kind as never, f)) as typeof tx.list })) };
    const docs = await store.list(CLIENT, "document", () => true);
    if (!docs.ok) throw new Error(docs.message);
    const view = { docs: docs.records.map((d) => d.record),
      period: PERIOD } as never;
    const step = { kind: "submit", artifact: "copy-deliverable",
      version: 1, key: "k1", by: "copywriter" } as never;
    const run = () => marketingEnsureTask(faulty, CLIENT, step, view, AT);
    const rows = async () => {
      const l = await store.list(CLIENT, "alarm",
        (a) => a.subject.startsWith("unread "));
      return l.ok ? l.records.map((x) => x.record) : [];
    };
    const tasks = async () => {
      const l = await store.list(CLIENT, "task", () => true);
      return l.ok ? l.records.map((x) => x.record) : [];
    };
    for (let n = 0; n < 2; n += 1) {
      expect(await run()).toMatchObject({ ok: true });
      expect(await tasks()).toEqual([]);
      expect((await rows()).length).toBe(1);
    }
    broken = false;
    expect(await run()).toMatchObject({ ok: true });
    expect(JSON.stringify((await tasks())[0]?.todo)).toContain(WORDS);
    expect((await rows())[0]?.closedAt).toBeDefined();
  });
});
