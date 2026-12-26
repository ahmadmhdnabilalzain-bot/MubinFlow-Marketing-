// What every held talk owes: one row under its own name, and answering
// that row opens it.
import { expect } from "vitest";
import {
  marketingTalkNeedsPerson, type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  marketingAnswerAlarm,
} from "../../../src/marketing/services/figures-learning";
import {
  marketingTalkHeldSubject,
} from "../../../src/marketing/services/talks-held";
import type { MarketingStore } from "../../../src/marketing/ports/store";
import { CLIENT } from "./m2a-kit";

export async function rowOpens(store: MarketingStore,
  talk: () => Promise<MarketingTalk>, at: string) {
  const t = await talk();
  expect(marketingTalkNeedsPerson(t), t.channel).toBe(true);
  const name = marketingTalkHeldSubject(t);
  const l = await store.list(CLIENT, "alarm", (a) => a.subject === name);
  expect(l.ok && l.records.map((x) => x.record.owner), `${t.channel} row`)
    .toEqual(["account-manager"]);
  expect(await marketingAnswerAlarm(store as never, CLIENT, "talk-held",
    name, at, "account-manager", { kind: "action", words: "Ask again." }),
  `${t.channel} release`).toEqual({ ok: true });
  expect(marketingTalkNeedsPerson(await talk()), `${t.channel} opened`)
    .toBe(false);
}
