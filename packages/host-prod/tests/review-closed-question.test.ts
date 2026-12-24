import { describe, expect, it } from "vitest";
import {
  answerReadBack, memoryRecords, ORDER_READ_BACK,
} from "@payroll/marketing-worker-service";
import { matched } from "../src/client-words";

const at = "2026-12-20T06:00:00Z";
const ask = (records: ReturnType<typeof memoryRecords>, key: string,
  en: string) => records.put("client-message", `c1/${key}`,
  { client: "c1", key, kind: "question", at, en, ar: en });

describe("a question a button answered", () => {
  it("is not matched to a later message", async () => {
    const records = memoryRecords();
    await ask(records, "order/O1/read-back/1", "Is this page right?");
    await ask(records, "city/O1", "Which city?");
    await records.put(ORDER_READ_BACK, "c1/O1", { order: "O1",
      status: "awaiting-client", version: 1, corrections: [] });
    await answerReadBack(records, "c1", "O1", { text: "confirm",
      by: "Sam", at, isWord: () => true });
    let asked = 0;
    const got = await matched(records, "c1", [{ id: "e1",
      at: "2026-12-20T07:00:00Z", message: "Dubai" }],
    async () => { asked += 1; return null; }, async () => { asked += 1; });
    expect(asked).toBe(0);
    expect(got[0]?.about).toBe("Which city?");
  });
});
