// A day further back than a pass reads is given up on the row, once.
import { TEAM_QUEUE } from "@payroll/contract";
import { fileMatter } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { catchUp, dayBook } from "../src/day-reads";
import { pgRecords } from "../src/kv";
import { freshDb, host } from "./kit";

const C = "walk-bakery";
const AT = `${C}/stopped/daily-read-instagram`;

describe("days too far back to read", () => {
  it("are written on the row once, with why, and never read", async () => {
    const h = await host(await freshDb());
    const records = pgRecords(h.db, h.time.iso);
    await fileMatter({ records } as never, AT, { client: C,
      kind: "triage", at: h.time.iso(), seat: "operations-manager" as never,
      reasons: ["stopped"] });
    const book = dayBook(h.db, records, h.time.iso);
    const store = { list: async () => ({ ok: true, records: [{ record: {
      platform: "instagram", day: "2026-01-01", state: "unread" } }] }) };
    const asked: string[] = [];
    const pass = () => catchUp({ store } as never, book, async (d) => {
      asked.push(d);
      return { ok: true } as never;
    }, C, "instagram", "2026-12-07");
    const first = await pass();
    await pass();
    const row = await records.get<{ reasons: string[] }>(TEAM_QUEUE, AT);
    const lines = row!.reasons.filter((r) => r.includes("120 days"));
    expect(lines).toEqual(["instagram cannot give 220 days from "
      + "2026-01-01 to 2026-08-08 (more than 120 days back); it is not "
      + "asked again."]);
    expect(asked.filter((d) => d < "2026-08-09")).toEqual([]);
    expect((await book.given(C, "instagram"))[0]).toBe("2026-01-01");
    expect(first).toMatchObject({ ok: true });
    await h.close();
  });
});
