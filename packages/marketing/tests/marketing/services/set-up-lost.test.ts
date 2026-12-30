// A set-up record lost after the work began: nothing is planned for the
// client's change until it is back, and then the change is carried out.
import { describe, expect, it } from "vitest";
import { CLIENT, m2aRig, PERIOD, storeDoc } from "./m2a-kit";

const WORDS = "صلحوا الإملاء بالنص";
const AT = "2026-12-06T09:00:00.000Z";

describe("a set-up lost later", () => {
  it("holds the client's change, then carries it out", async () => {
    const r = await m2aRig();
    await storeDoc(r, "copy-deliverable", 1, "changes-requested");
    const store = r.ports.store;
    expect((await store.create(CLIENT, "signup-account", {
      client: CLIENT, business: "Demo", email: "o@demo.example",
      mobile: "+971500000000", createdAt: AT } as never)).ok).toBe(true);
    expect((await store.create(CLIENT, "client-change", {
      id: "11111111-1111-4111-8111-111111111111", client: CLIENT,
      by: { userId: "u-owner-1", name: "Sam", role: "client-owner" },
      about: { type: "document", artifact: "copy-deliverable",
        version: 1, key: "k1" }, wordsData: WORDS, at: AT } as never)).ok)
      .toBe(true);
    let lost = true;
    const get = store.get.bind(store), many = store.many;
    store.many = undefined as never;
    store.get = ((c: string, k: never, key: string) => lost && k === "profile"
      ? Promise.resolve({ ok: false, code: "not-found", message: "gone" })
      : get(c, k, key)) as never;
    const changes = async () => {
      const l = await store.list(CLIENT, "task",
        (t) => JSON.stringify(t.todo).includes(WORDS));
      return l.ok ? l.records.length : -1;
    };
    const run = () => r.make().runClient({ client: CLIENT, period: PERIOD });
    expect((await run()).ok).toBe(true);
    expect(await changes()).toBe(0);
    lost = false;
    // exact optional types: put it back, or take the key away again
    if (many) store.many = many;
    else delete store.many;
    expect((await run()).ok).toBe(true);
    expect(await changes()).toBeGreaterThan(0);
  });
});
