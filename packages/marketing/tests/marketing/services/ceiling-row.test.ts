// "Settled" on the ceiling row never hides a change that still waits: the
// row stays until nothing sent back is waiting.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingClientRow, marketingConsentDue,
} from "../../../src/marketing";
import { CLIENT, rig } from "./order-pictures-rig";
import {
  marketingUnmadeTold,
} from "../../../src/marketing/services/sent-back-unmade";
import { storeDoc } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const SUBJECT = "ceiling 2026-12-01-31d";

describe("the ceiling row", () => {
  it("stays while a sent-back change waits, then closes", async () => {
    const t = await rig();
    const store = t.r.ports.store;
    await storeDoc(t.r as never, "marketing-strategy", 1,
      "changes-requested");
    await store.create(CLIENT, "client-change", {
      id: "11111111-1111-4111-8111-111111111111", client: CLIENT,
      by: { userId: "u-owner-1", name: "Sam Owner", role: "client-owner" },
      about: { type: "document", artifact: "marketing-strategy",
        version: 1 }, wordsData: "change it", at: AT } as never);
    await marketingClientRow(store, CLIENT, SUBJECT, "Stopped.", AT);
    const row = async () => {
      const got = await store.get(CLIENT, "alarm", `talk-held/${SUBJECT}`);
      if (!got.ok) throw new Error(got.message);
      return got.record;
    };
    expect(await marketingAnswerAlarm(store, CLIENT, "talk-held", SUBJECT,
      AT, "account-manager", { kind: "action", words: "Next month.",
        settled: true })).toEqual({ ok: true });
    await marketingConsentDue(t.r.ports as never, CLIENT, t.stamp(), 24);
    expect((await row()).closedAt).toBeUndefined();
    // as every road does it: a new version, the old one left as it was
    await storeDoc(t.r as never, "marketing-strategy", 2, "draft");
    await marketingConsentDue(t.r.ports as never, CLIENT, t.stamp(), 24);
    expect((await row()).closedAt).toBeDefined();
  });
});

describe("a version handed in since", () => {
  it("files no row for the old one that nothing takes up", async () => {
    const t = await rig();
    const store = t.r.ports.store;
    await storeDoc(t.r as never, "website-copy", 1, "changes-requested");
    await storeDoc(t.r as never, "website-copy", 2, "draft");
    await store.create(CLIENT, "client-change", {
      id: "22222222-2222-4222-8222-222222222222", client: CLIENT,
      by: { userId: "u-owner-1", name: "Sam Owner", role: "client-owner" },
      about: { type: "document", artifact: "website-copy", version: 1 },
      wordsData: "change it", at: AT } as never);
    await marketingUnmadeTold(store, CLIENT, [], AT);
    const l = await store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("unmade "));
    expect(l.ok && l.records).toEqual([]);
  });
});
