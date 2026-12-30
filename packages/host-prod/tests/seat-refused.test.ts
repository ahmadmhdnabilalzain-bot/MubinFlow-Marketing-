// A support reply the door refuses is our fault: the team gets one row
// and the client is told it waits, never left without a word.
import { tmpdir } from "node:os";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingFileSupport, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { claudeSeatDrafter } from "@payroll/marketing-worker-service";

const ROOT = path.resolve(import.meta.dirname, "../../..");

it("a refused support reply raises a row and tells the client",
  async () => {
    const box = mkdtempSync(path.join(tmpdir(), "seat-refused-"));
    // a jobs root that is a file: the door has no folder, so it refuses
    const jobs = path.join(box, "jobs");
    writeFileSync(jobs, "");
    const store = marketingMemoryStore();
    let at = "2026-12-20T09:00:00.000Z";
    const now = () => at;
    await store.create("demo-shop", "client-number", { client: "demo-shop",
      n: 1, owner: "demo-shop", at });
    const f = await marketingFileSupport({ store, now,
      limit: { hit: async () => 0 }, fallbackClient: "demo-shop" },
    { client: "demo-shop", topic: "delivery", visitor: "v-1", lang: "en",
      email: "owner@placeholder.example", message: "Where is it?" });
    if (!f.ok) throw new Error(f.message);
    const draft = claudeSeatDrafter(ROOT, jobs, store);
    expect(await draft({ seat: f.entry.seat, round: 1, client: "demo-shop",
      matter: f.entry.matter, topic: "delivery", lang: "en",
      email: "a@b.ae", message: "x" })).toMatchObject({ ok: false,
      message: expect.stringContaining("refused") });
    for (const t of ["09:00", "09:30", "12:00", "20:00"]) {
      at = `2026-12-20T${t}:00.000Z`;
      await marketingAnswerSupport({ store, now }, draft);
    }
    const rows = await store.list("demo-shop", "owner-decision");
    expect(rows.ok && rows.records.length).toBe(1);
    const mail = await store.list("demo-shop", "client-message");
    expect(mail.ok && mail.records.some((x) =>
      x.record.reason.startsWith("support"))).toBe(true);
    rmSync(box, { recursive: true, force: true });
  }, 200_000);
