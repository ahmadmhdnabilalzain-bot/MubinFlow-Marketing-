// A reading that died is our silence, not the client's unclear answer:
// the reader is asked again by the clock, the client is not.
import { describe, expect, it } from "vitest";
import {
  marketingConsentAsk, marketingConsentDue, marketingConsentSettle,
  marketingPrint,
} from "../../../src/marketing";
import { ASK, CLIENT, picture, rig } from "./order-pictures-rig";

const yes = [{ picture: "*", says: "yes" as const, condition: false }];

async function world() {
  const t = await rig();
  const bytes = picture("y.png", "testsrc", "900x600");
  const file = await t.upload(bytes);
  const print = marketingPrint(bytes);
  const answers = async () =>
    (await marketingConsentSettle(t.r.ports.store, CLIENT))!
      .map((r) => r.answer);
  const askRows = async () => {
    const l = await t.r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("consent asks "));
    return l.ok ? l.records.length : -1;
  };
  const again = () => marketingConsentAsk(t.r.ports.store, {
    client: CLIENT, kind: "picture", subject: print, words: ASK,
    at: t.stamp(), chat: "intake-chat/website" });
  const up = async () => (await t.call({ do: "upload", name: "screen",
    shows: "their screen", file })).output.status;
  return { t, print, answers, askRows, again, up };
}

describe("a reading that died", () => {
  it("leaves the question open, asked once, then yes", async () => {
    const x = await world();
    // one unclear answer first: a second unclear one would end the asking
    await x.t.asked("picture", x.print);
    await x.t.said("hmm", "unclear");
    const id = await x.t.asked("picture", x.print);
    await x.t.said("yes please", "yes", "*", undefined, null);
    expect(await x.answers()).toEqual(["unclear", "open"]);
    expect(await x.askRows()).toBe(0);
    expect(await x.again()).toBe(id);
    expect((await x.answers()).length).toBe(2);
    await marketingConsentDue({ ...x.t.r.ports,
      second: async () => yes }, CLIENT, new Date(Date.parse(x.t.stamp())
      + 3_600_000).toISOString(), 72);
    expect(await x.answers()).toEqual(["unclear", "yes"]);
    expect(await x.up()).toBe("filed");
  });
});
