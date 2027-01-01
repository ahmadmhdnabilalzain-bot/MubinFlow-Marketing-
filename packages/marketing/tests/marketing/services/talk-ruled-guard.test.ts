// Every channel, ruled "does not stand" and confirmed, with only the
// app's own passes after it: the ruling is the answer, the maker is
// called or a row stands. A meeting's redo needs a meeting on file:
// talk-meeting-ruled.test.ts.
import { describe, expect, it } from "vitest";
import {
  MARKETING_TALK_CHANNELS, type MarketingTalkChannel,
} from "@payroll/contract";
import {
  MARKETING_TALK_ACTS, marketingTalkByTool, type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingTalkFollow } from
  "../../../src/marketing/services/talks";
import { CLIENT, m2aRig } from "./m2a-kit";
import { AT, PERIOD, passes } from "./talk-redo-kit";

const ID = "00000000-0000-4000-8000-0000000000c1";
const MAKER = "client-onboarding";
const ruled = (channel: MarketingTalkChannel) => ({
  id: ID, client: CLIENT, channel, asker: "account-manager", to: MAKER,
  ruler: "operations-manager", state: "confirmed",
  stands: false,
  n: 1, question: "Why?", askedAt: AT, answer: "No.",
  answeredAt: AT, consultTask: "00000000-0000-4000-8000-0000000000c2",
  askerTask: "00000000-0000-4000-8000-0000000000c3",
  turns: [{ by: "account-manager", kind: "ask", text: "Why?", at: AT },
    { by: "operations-manager", kind: "ruling", text: "Again.", at: AT }],
}) as unknown as MarketingTalk;

export async function afterRuled(channel: MarketingTalkChannel) {
  const r = await m2aRig();
  const placed = await r.ports.store.transaction(CLIENT, async (tx) => {
    const t = ruled(channel);
    const w = await tx.create(CLIENT, "consult", t as never);
    if (!w.ok) throw new Error(w.message);
    const got = await tx.get(CLIENT, "consult", ID);
    if (!got.ok) throw new Error(got.message);
    const bad = await marketingTalkFollow(tx as never,
      got.record as MarketingTalk, got.version,
      { now: AT, period: PERIOD });
    if (bad) throw new Error(bad.message);
    return { ok: true as const };
  });
  expect(placed).toMatchObject({ ok: true });
  const called = await passes(r, r.tools, async () => {}, 6);
  const rows = await r.ports.store.list(CLIENT, "alarm");
  const t = await r.ports.store.get(CLIENT, "consult", ID);
  if (!t.ok) throw new Error(t.message);
  // the talk's own task, not any work of the same seat
  const mine = `${MAKER} ${t.record.consultTask}`;
  return { maker: called.filter((x) => x === mine).length,
    acted: t.record.acted !== undefined,
  rows: rows.ok ? rows.records.map((x) => x.record)
    .filter((x) => x.subject.includes(ID) || x.figures.includes(ID))
    .map((x) => x.subject) : [] };
}

const HERE = MARKETING_TALK_CHANNELS.filter((c) =>
  MARKETING_TALK_ACTS[c] !== "meeting");

describe("a ruling that the work does not stand", () => {
  it.each(HERE)("%s is acted on or told", async (channel) => {
    const got = await afterRuled(channel);
    // words answer only a plain question
    expect(got.acted).toBe(MARKETING_TALK_ACTS[channel] === "question");
    expect(got.acted || got.maker > 0 || got.rows.length > 0).toBe(true);
    // a tool's own work is done by nobody unless the app calls the maker
    if (marketingTalkByTool(channel)) expect(got.maker).toBeGreaterThan(0);
  });
});
