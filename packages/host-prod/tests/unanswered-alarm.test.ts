// A held row nobody answers ends on the team's page (LEDGER 5bz): the
// account manager's row goes to the operations manager at its time, and a
// day after that, still unanswered, to a person. Once, however many passes.
import { describe, expect, it } from "vitest";
import type { MarketingAlarm } from "@payroll/contract";
import { escalateAlarms } from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { listQueue } from "../src/team-queue";
import { putPasses } from "../src/worker";
import { freshDb, hand, host } from "./kit";

const AT = Date.UTC(2026, 11, 7, 9);
const DAY = 86_400_000;
const CLIENT = "client-a";
const ROW: MarketingAlarm = { client: CLIENT, kind: "talk-held",
  subject: "maker m1 copy-deliverable", shelf: "run",
  raisedAt: new Date(AT).toISOString(),
  answerBy: new Date(AT + DAY).toISOString(),
  figures: "nothing handed in", clientWords: "We are on it.",
  owner: "account-manager" };

describe("a held row nobody answers", () => {
  it("is on the team's page a day after it went up, once", async () => {
    const now = hand(AT);
    const h = await host(await freshDb(), { now });
    await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0001", strict: false,
      createdAt: new Date(AT).toISOString() } as never);
    await h.ports.store.create(CLIENT, "alarm", ROW);
    const records = pgRecords(h.db, h.time.iso);
    const up = () => escalateAlarms({ store: h.ports.store,
      now: async () => h.time.iso() } as never, CLIENT);
    const mine = async () => (await listQueue(records))
      .filter((i) => i.kind === "alarm-unanswered");
    now.set(AT + DAY + 1);
    await up();
    await putPasses(h);
    expect(await mine()).toEqual([]);
    for (const days of [2, 3, 4]) {
      now.set(AT + days * DAY + 2);
      await up();
      await putPasses(h);
    }
    expect((await mine()).map((i) => [i.client, i.state]))
      .toEqual([[CLIENT, "open"]]);
  }, 120_000);
});
