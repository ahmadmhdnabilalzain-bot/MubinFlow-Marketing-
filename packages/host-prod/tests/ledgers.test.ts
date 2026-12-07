import { describe, expect, it } from "vitest";
import { ledgerService } from "../src";
import { CLIENT, OTHER, freshDb, host } from "./kit";

describe("one ledger service for every connector", () => {
  it("the platform form takes a key once and lets a lapsed one go",
    async () => {
      const h = await host(await freshDb());
      const l = ledgerService(h.ports.store, h.time.iso).connector();
      const mine = { shape: "s", op: "publish", steps: {}, owner: "a",
        until: 100 };
      expect((await l.claim(CLIENT, "key-1", mine, 50)).mine).toBe(true);
      const late = { ...mine, owner: "b", until: 300 };
      expect((await l.claim(CLIENT, "key-1", late, 60)).mine).toBe(false);
      expect((await l.claim(CLIENT, "key-1", late, 150)).mine).toBe(true);
      await l.put(CLIENT, "key-1", { shape: "s", op: "publish", steps: {},
        outcome: { ok: true, value: { id: "1" } } });
      const done = await l.claim(CLIENT, "key-1", late, 9999);
      expect(done.mine).toBe(false);
      expect(done.entry.outcome.ok).toBe(true);
      await h.close();
    });
  it("the email form claims once and counts sends by address hash",
    async () => {
      const h = await host(await freshDb());
      const l = ledgerService(h.ports.store, h.time.iso).email();
      const e = { shape: "s", op: "send", steps: {} };
      expect((await l.claim(CLIENT, "mail-1", e)).fresh).toBe(true);
      expect((await l.claim(CLIENT, "mail-1", e)).fresh).toBe(false);
      const t = h.time.ms() - 3 * 86_400_000;
      await l.note(CLIENT, "who-1", t);
      await l.note(CLIENT, "who-1", t + 5000);
      expect(await l.count(CLIENT, "who-1", t + 2000)).toBe(1);
      expect(await l.count(CLIENT, "who-1", t - 1000)).toBe(2);
      expect(await l.count(OTHER, "who-1", 0)).toBe(0);
      await h.close();
    });
  it("the WhatsApp form claims each item once and keeps its words",
    async () => {
      const h = await host(await freshDb());
      const l = ledgerService(h.ports.store, h.time.iso).whatsapp();
      expect((await l.open(CLIENT, "wa-1", "shape")).fresh).toBe(true);
      expect((await l.open(CLIENT, "wa-1", "shape")).fresh).toBe(false);
      expect(await l.claimItem(CLIENT, "wa-1", "p-1")).toBe(true);
      expect(await l.claimItem(CLIENT, "wa-1", "p-1")).toBe(false);
      await l.setItem(CLIENT, "wa-1", "p-1", { state: "done",
        wamid: "w1" });
      expect((await l.items(CLIENT, "wa-1"))["p-1"]).toEqual({
        state: "done", wamid: "w1" });
      await l.releaseItem(CLIENT, "wa-1", "p-1");
      expect(await l.claimItem(CLIENT, "wa-1", "p-1")).toBe(true);
      await l.note(CLIENT, "who", "stop", 700);
      await l.note(CLIENT, "who", "stop", 300);
      expect(await l.last(CLIENT, "who", "stop")).toBe(700);
      const big = JSON.stringify({ x: "y".repeat(5000) });
      await l.setItem(CLIENT, "wa-1", "answer", { state: "answer",
        json: big });
      expect((await l.items(CLIENT, "wa-1")).answer).toEqual({
        state: "answer", json: big });
      await h.close();
    });
});
