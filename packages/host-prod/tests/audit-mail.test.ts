// Mail that waits for the morning does not hold back mail that goes now.
import { describe, expect, it } from "vitest";
import {
  drainOutbox, outboxChannel, recorderTransport,
} from "../src";
import { queueTeamAlert } from "../src/runner-outbox";
import { freshDb, hand, host } from "./kit";

describe("the outbox in quiet hours", () => {
  it("sends an urgent mail queued behind many held ones", async () => {
    const db = await freshDb(), clock = hand(Date.UTC(2026, 11, 7, 9));
    const h = await host(db, { now: clock });
    const out = outboxChannel(db, clock);
    for (let i = 0; i < 60; i++) {
      await out.send({ id: `m${i}`, client: "c1", to: "a@demo.example",
        subject: "s", en: "e", ar: "e", reason: "preview" } as never);
    }
    clock.set(Date.UTC(2026, 11, 7, 19)); // 23:00 in the Gulf
    await queueTeamAlert(db, { id: "alert-1", to: "team@demo.example",
      subject: "s", text: "t" }, h.time.iso());
    const t = recorderTransport();
    const r = await drainOutbox(h, t);
    expect(t.sent.map((m) => m.id)).toEqual(["alert-1"]);
    expect(r.held).toBe(60);
  });
});
