// A worker note counts as sent only once the mail has really gone: the
// scheduler handing it to the outbox is not the send.
import { describe, expect, it } from "vitest";
import { runScheduler } from "@payroll/marketing-site-deploy";
import { drainOutbox, outboxChannel, recorderTransport } from "../src";
import { pgRecords } from "../src/kv";
import { freshDb, hand, host } from "./kit";

const KEY = "c1/social/o1/month/preview";

describe("a worker note in production", () => {
  it("is recorded as sent by the mail sender, not by the queueing",
    async () => {
      const db = await freshDb(), clock = hand(Date.UTC(2026, 11, 7, 9));
      const h = await host(db, { now: clock });
      const records = pgRecords(db, h.time.iso);
      await records.put("client-message", KEY, { client: "c1", en: "e",
        ar: "e", at: h.time.iso() });
      const tick = () => runScheduler({ env: { store: h.ports.store,
        now: h.time.iso }, records, channel: outboxChannel(db, clock),
      emailOf: async () => "a@demo.example", clients: async () => ["c1"],
      liveInput: async () => null } as never);
      await tick();
      // the sender is down for 100 hours: queued, never sent
      clock.set(Date.UTC(2026, 11, 11, 13));
      await tick();
      expect(await records.get("client-message-sent", KEY))
        .toBeUndefined();
      expect(await records.get("client-message-handed", KEY)).toBeDefined();
      const t = recorderTransport();
      await drainOutbox(h, t);
      expect(t.sent.map((m) => m.id)).toEqual([`note/${KEY}`]);
      expect(await records.get("client-message-sent", KEY))
        .toEqual({ at: h.time.iso() });
    });
  it("is never sent to a client with no address of their own",
    async () => {
      const db = await freshDb(), clock = hand(Date.UTC(2026, 11, 7, 9));
      const h = await host(db, { now: clock });
      const records = pgRecords(db, h.time.iso);
      await records.put("client-message", KEY, { client: "c1", en: "e",
        ar: "e", at: h.time.iso() });
      await runScheduler({ env: { store: h.ports.store, now: h.time.iso },
        records, channel: outboxChannel(db, clock),
        emailOf: async () => null, clients: async () => ["c1"],
        liveInput: async () => null } as never);
      await drainOutbox(h, recorderTransport());
      expect(await records.get("client-message-sent", KEY))
        .toBeUndefined();
    });
});
