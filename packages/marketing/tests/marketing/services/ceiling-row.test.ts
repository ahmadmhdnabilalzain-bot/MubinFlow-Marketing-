// "Settled" on the ceiling row never hides a change that still waits: the
// row stays until nothing sent back is waiting.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingClientRow, marketingConsentDue,
} from "../../../src/marketing";
import { CLIENT, rig } from "./order-pictures-rig";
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
    const l = await store.list(CLIENT, "document",
      (d) => d.envelope.artifact === "marketing-strategy");
    const { record, version } = (l.ok ? l.records : [])[0]!;
    await store.replace(CLIENT, "document", { ...record, envelope:
      { ...record.envelope, status: "draft" } }, version);
    await marketingConsentDue(t.r.ports as never, CLIENT, t.stamp(), 24);
    expect((await row()).closedAt).toBeDefined();
  });
});
