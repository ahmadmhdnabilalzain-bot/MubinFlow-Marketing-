// LEDGER 5dq: the seat that reads each piece before it goes out is shown
// the contacts the client called private and asked about them by
// meaning; a maker is not; answers of another order reach nobody.
import { expect, test } from "vitest";
import { storedAnswers } from "../src/pack-scope";
import { TASK } from "./kit";

const chat = { service: "website", status: "handed-over", order: "o-1",
  turns: [], floor: { approvals: { value: "Sara 055 987 6543" } } };
const store = { list: async () => ({ ok: true,
  records: [{ record: chat }] }),
  get: async (_c: string, kind: string) => kind === "job"
    ? { ok: false } : { ok: true,
      record: { email: "owner@nakhla.example" } } } as never;

test("the reviewer is asked; a maker is not", async () => {
  const read = storedAnswers(store);
  const asked = await read({ ...TASK, agent: "quality-reviewer" });
  expect(asked).toContain("phone number: 971559876543");
  expect(asked).toContain("owner@nakhla.example");
  expect(asked).toContain("does the piece give away any of these");
  expect(await read({ ...TASK, agent: "copywriter" }))
    .not.toContain("does the piece give away");
});

test("a job that is not found brings no order's answers", async () => {
  const read = storedAnswers(store);
  const got = await read({ ...TASK, agent: "copywriter",
    jobNumber: "J-404" });
  expect(got).toBe("");
});
