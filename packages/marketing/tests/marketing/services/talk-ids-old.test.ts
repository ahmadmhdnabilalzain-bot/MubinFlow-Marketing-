// A talk saved under an id of before stays as it is: it goes on holding,
// and no new piece is matched to it by guess.
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm, marketingTalkHold }
  from "../../../src/marketing";
import { marketingKeyedId } from "../../../src/marketing/services/common";
import { marketingTalksTakeUp } from
  "../../../src/marketing/services/talks-take-up";
import { marketingHandOverOpen }
  from "../../../src/marketing/services/talks-a";
import { CLIENT, PERIOD, m2aRig, storeDoc } from "./m2a-kit";

const DOC = "creative-direction";
const AT = "2026-12-06T09:00:00.000Z";

describe("a hand-over saved under the old id", () => {
  it("is neither taken for the new piece's nor changed", async () => {
    const r = await m2aRig();
    await storeDoc(r, DOC, 1, "signed-off",
      { signOff: { by: "account-manager", date: "2026-12-06" } });
    const old = marketingKeyedId("handover", CLIENT, DOC, "1",
      "copywriter", "");
    await r.ports.store.create(CLIENT, "consult", { ...marketingTalkOpen({
      id: old, client: CLIENT, channel: "hand-over", opener: "copywriter",
      to: "creative-director", question: "Handed.", event: "opener" }, AT),
    ref: { artifact: DOC, version: 1 } });
    const before = await r.ports.store.get(CLIENT, "consult", old);
    expect(await marketingHandOverOpen(r.ports.store, { id: "t",
      client: CLIENT, agent: "copywriter", artifact: "copy-deliverable",
      period: PERIOD, builtFrom: [{ artifact: DOC, version: 1 }],
    } as never, AT)).toBe(true);
    const l = await r.ports.store.list(CLIENT, "consult",
      (c) => c.channel === "hand-over");
    expect(l.ok && l.records.length).toBe(2);
    expect(await r.ports.store.get(CLIENT, "consult", old))
      .toEqual(before);
    expect(await marketingTalkHold(r.ports.store, CLIENT)).not.toBeNull();
  });
});

// reader: an old-name talk gets a row, and is not renamed
describe("reader: a talk under the old name", () => {
  it("has a row for the account manager", async () => {
    const r = await m2aRig();
    const old = marketingKeyedId("handover", CLIENT, DOC, "1",
      "copywriter", "");
    await r.ports.store.create(CLIENT, "consult", { ...marketingTalkOpen({
      id: old, client: CLIENT, channel: "hand-over", opener: "copywriter",
      to: "creative-director", question: "Handed.", event: "opener" }, AT),
    ref: { artifact: DOC, version: 1 } });
    await marketingTalksTakeUp(r.ports.store, CLIENT, AT);
    await marketingTalksTakeUp(r.ports.store, CLIENT, AT);
    const l = await r.ports.store.list(CLIENT, "alarm");
    const rows = l.ok ? l.records.filter((x) =>
      x.record.subject.includes(old)) : [];
    expect(rows).toHaveLength(1);
    expect(rows[0]!.record.figures).toContain("old name");
    expect((await r.ports.store.get(CLIENT, "consult", old)).ok).toBe(true);

    // answered, it rests a day; still open, it comes back
    const name = `talk-old-name ${old}`;
    const row = async () => {
      const got = await r.ports.store.get(CLIENT, "alarm",
        `talk-held/${name}`);
      if (!got.ok) throw new Error(got.message);
      return got.record;
    };
    await marketingAnswerAlarm(r.ports.store, CLIENT, "talk-held", name,
      AT, "account-manager", { kind: "reason", words: "Noted" });
    await marketingTalksTakeUp(r.ports.store, CLIENT,
      "2026-12-06T10:00:00.000Z");
    expect((await row()).answer).toBeDefined();
    await marketingTalksTakeUp(r.ports.store, CLIENT,
      "2026-12-07T10:00:00.000Z");
    expect((await row()).answer).toBeUndefined();
    expect((await row()).figures).toContain('answered: "Noted"');
    // the talk closed: the row goes
    const talk = await r.ports.store.get(CLIENT, "consult", old);
    if (!talk.ok) throw new Error(talk.message);
    await r.ports.store.replace(CLIENT, "consult",
      { ...talk.record, state: "confirmed" } as never, talk.version);
    await marketingTalksTakeUp(r.ports.store, CLIENT,
      "2026-12-07T11:00:00.000Z");
    expect((await row()).closedAt).toBeDefined();
  });
});
