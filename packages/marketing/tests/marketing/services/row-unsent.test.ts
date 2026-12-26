// A row raised over a confirmed talk for something still not done stays
// open: the sweep of finished talks does not close it.
import { expect, it } from "vitest";
import { marketingTalkAnswer, marketingTalkConfirm, marketingTalkOpen }
  from "@payroll/engine/marketing";
import { marketingKeyedId } from
  "../../../src/marketing/services/common";
import { marketingSupportRelease } from
  "../../../src/marketing/services/support-release";
import { marketingTalksTakeUp } from
  "../../../src/marketing/services/talks-take-up";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";

it("a passed reply that cannot be sent keeps its row", async () => {
  const r = await m2aRig();
  const e = { client: CLIENT, id: "e1", matter: "billing", lang: "en" };
  const id = marketingKeyedId("talk-support", CLIENT, "e1");
  const open = marketingTalkOpen({ id, client: CLIENT, channel: "support",
    opener: "copywriter" as never, to: "account-manager" as never,
    event: "answerer", question: "Pass it." }, AT);
  const a = marketingTalkAnswer(open, "account-manager", "English only.",
    AT);
  if (!a.ok) throw new Error(a.why);
  const c = marketingTalkConfirm(a.talk, "copywriter", "Passed.", AT);
  if (!c.ok) throw new Error(c.why);
  await r.ports.store.create(CLIENT, "consult", c.talk);
  const rows = async () => {
    const l = await r.ports.store.list(CLIENT, "alarm");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  let first: unknown;
  for (let day = 6; day < 10; day += 1) {
    const now = `2026-12-0${day}T09:00:00.000Z`;
    await marketingSupportRelease({ store: r.ports.store,
      now: () => now }, (async () => null) as never, e as never,
    [{ id: "e1/r1", entry: "e1", client: CLIENT, waits: true }] as never);
    await marketingTalksTakeUp(r.ports.store, CLIENT, now);
    const [row, more] = await rows();
    expect([more, row!.closedAt, row!.history]).toEqual(
      [undefined, undefined, undefined]);
    first ??= [row!.raisedAt, row!.answerBy];
    expect([row!.raisedAt, row!.answerBy]).toEqual(first);
  }
});
