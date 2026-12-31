// A hand-up to Operations carries the whole matter, and keeps the whole
// of what Operations answers: no length shortens either.
import { expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkUnheard, marketingTalkNeedsPerson,
  marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import { marketingTeamTalkRun }
  from "./pointed-host";
import { marketingKeepHave } from
  "../../../src/marketing/services/talks-told";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const LONG = `${"Which line reads best here? ".repeat(400)}The last word.`;

it("cuts neither the matter nor the answer", async () => {
  const store = (await m2aRig()).ports.store;
  let t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel: "team-queue", opener: "arabic-editor", to: "copywriter",
    askerTask: "a1", consultTask: "c1", question: LONG }, AT);
  t = { ...t, ruler: "account-manager" };
  while (!marketingTalkNeedsPerson(t)) {
    t = marketingTalkUnheard(t, "account-manager", AT);
  }
  await store.create(CLIENT, "consult", t);
  for (let day = 7; day < 14; day += 1) {
    await marketingTeamTalkRun(store, CLIENT, { decide: async () => null,
      confirm: async () => null },
    `2026-12-${String(day).padStart(2, "0")}T09:00:00.000Z`);
  }
  const talks = await store.list(CLIENT, "consult",
    (c) => c.question.startsWith("talk-held/talk "));
  const told = talks.ok ? talks.records[0]!.record : undefined;
  expect(told?.question).toContain(LONG);
  const said = { by: "operations-manager" as const, kind: "confirm" as const,
    text: LONG, at: AT };
  await store.transaction(CLIENT, async (tx) => {
    await marketingKeepHave(tx,
      { ...told!, turns: [...told!.turns, said] });
    return { ok: true as const };
  });
  const rows = await store.list(CLIENT, "alarm");
  expect(rows.ok && rows.records[0]!.record.toldUp?.[0]?.have?.words)
    .toBe(LONG);
});
