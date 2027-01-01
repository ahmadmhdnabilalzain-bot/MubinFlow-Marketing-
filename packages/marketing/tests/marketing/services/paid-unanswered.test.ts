// A paid call whose run died after it was sent leaves its attempt
// pending, and the piece waits on it: the app's own passes tell it once.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from
  "../../../src/marketing/services/figures-learning";
import { marketingConsentLift } from
  "../../../src/marketing/services/consent-lift";
import { CLIENT } from "./m2a-kit";
import { backing, make, maker, mkRig } from "./mk-kit";
import { passes } from "./talk-redo-kit";

const listed = async (r: any, kind: string) => {
  const got = await r.ports.store.list(CLIENT, kind);
  return got.records.map((x: any) => x.record);
};
const rows = async (r: any) => (await listed(r, "alarm"))
  .filter((x: any) => !x.closedAt && x.subject.startsWith("unanswered "));
const pending = async (r: any) => (await listed(r, "media-attempt"))
  .filter((x: any) => x.state === "pending");

/** The maker sends a paid call and its process is gone: never answered. */
async function died() {
  backing.store = true;
  const r: any = await mkRig();
  const m = await maker(r);
  const media = r.ports.media;
  const real = media.generate;
  media.generate = () => new Promise(() => {});
  void m.call("media_make", make("still-one", "key-dead-1"));
  await expect.poll(async () => (await pending(r)).length).toBe(1);
  media.generate = real;
  return r;
}

describe("a paid call that was never answered", () => {
  it("is told once, with what it cost, and the row closes when the "
    + "attempt is answered", async () => {
    const r = await died();
    await passes(r, r.tools, async () => {}, 4);
    const told = await rows(r);
    expect(told).toHaveLength(1);
    expect(told[0].figures).toContain("still-one");
    expect(told[0].figures).toContain("USD 0.04,");
    const [a] = await pending(r);
    const got: any = await r.ports.store.get(CLIENT, "media-attempt",
      `${a.piece}/${a.asset}/${a.attempt}`);
    await r.ports.store.replace(CLIENT, "media-attempt",
      { ...got.record, state: "failed" }, got.version);
    // the service tick's own closing of rows
    await marketingConsentLift(r.ports.store, CLIENT,
      "2026-12-28T09:00:00.000Z");
    await passes(r, r.tools, async () => {}, 5);
    expect(await rows(r)).toEqual([]);
  });
  it("ends on a person's settled, and the piece is made again",
    async () => {
      const r = await died();
      await passes(r, r.tools, async () => {}, 4);
      const [row] = await rows(r);
      const said = await marketingAnswerAlarm(r.ports.store, CLIENT,
        "talk-held", row.subject, "2026-12-28T09:00:00.000Z",
        "account-manager", { kind: "action", words: "Give it up.",
          settled: true });
      expect(said).toMatchObject({ ok: true });
      await passes(r, r.tools, async () => {}, 6);
      expect(await pending(r)).toEqual([]);
      expect(await rows(r)).toEqual([]);
      const m = await maker(r);
      const again = await m.call("media_make", make("still-one",
        "key-again", { redo: { replaces: 1, why: "Never answered" } }));
      expect(again).toMatchObject({ ok: true });
      const spent = (await listed(r, "media-attempt")).map((x: any) =>
        x.state);
      expect(spent).toContain("failed-charged");
    });
  it("is not told while it may still answer", async () => {
    const r = await died();
    const { marketingUnansweredTold } = await import(
      "../../../src/marketing/services/paid-unanswered");
    const [a] = await pending(r);
    await marketingUnansweredTold(r.ports.store, CLIENT,
      new Date(Date.parse(a.madeAt) + 10 * 60_000).toISOString());
    expect(await rows(r)).toEqual([]);
  });
});
