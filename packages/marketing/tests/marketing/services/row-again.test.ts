// A picture's settled row opens again when the client uploads it again,
// and not when we merely look at the same bytes once more.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingLookGate,
} from "../../../src/marketing";
import { CLIENT, rig } from "./order-pictures-rig";

const seen = { privateData: false, face: true, child: false };

describe("a settled picture row", () => {
  it("opens again on a new upload only", async () => {
    const t = await rig();
    const store = t.r.ports.store;
    const look = (since?: string) => marketingLookGate(store, {
      client: CLIENT, bytes: new TextEncoder().encode("a face"),
      extension: "png", name: "me.png", at: "2026-12-06T09:00:00.000Z",
      seen: seen as never, ...since ? { since } : {} });
    const rows = async () => {
      const l = await store.list(CLIENT, "alarm",
        (a) => a.subject.startsWith("picture "));
      return l.ok ? l.records.map((r) => r.record) : [];
    };
    await look("2026-12-06T09:00:00.000Z");
    expect(await marketingAnswerAlarm(store, CLIENT, "talk-held",
      (await rows())[0]!.subject, "2026-12-06T10:00:00.000Z",
      "account-manager", { kind: "action", words: "Spoke to them.",
        settled: true })).toEqual({ ok: true });
    await look();
    await look("2026-12-06T09:00:00.000Z");
    expect((await rows())[0]!.closedAt).toBeDefined();
    await look("2026-12-06T11:00:00.000Z");
    const now = await rows();
    expect(now).toHaveLength(1);
    expect(now[0]!.closedAt).toBeUndefined();
    expect(now[0]!.answer).toBeUndefined();
  });
});
