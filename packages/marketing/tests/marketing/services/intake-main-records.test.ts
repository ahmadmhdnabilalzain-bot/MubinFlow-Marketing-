// Chats written by main (34e8e7c494), for each service: they load, and
// each goes on. A confirmed one keeps the lines it was confirmed with;
// one still open is asked a line added since.
import { LOGO_FILE } from "./intake-chat-kit";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";
import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_SERVICES, marketingChatKey, MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingIntakeOpen, marketingListMissing, marketingStandingPrint,
} from "../../../src/marketing";
import records from "../../fixtures/main-records.json";
import { rig } from "./kit.js";

type State = ReturnType<typeof MarketingIntakeChatState.parse>;
const open = (st: State, floor: State["floor"], ready: boolean): State => {
  const { confirmedAt: _c, briefYes: _y, ...rest } = st;
  return { ...rest, status: "open", ready, floor };
};

const ONCE = "your approval once more: open the chat, read your "
  + "answers and press Approve";

describe.each(MARKETING_INTAKE_SERVICES)("%s", (service) => {
  const main = () => {
    const raw = (records as unknown as Record<string, any>)[service];
    // the fixture holds each read mark in two parts
    return MarketingIntakeChatState.parse({ ...raw, review: {
      ...raw.review, whole: raw.review.whole.map(
        (m: string[]) => m.join(":")) } });
  };

  it("confirmed or paid, it still goes to payment", async () => {
    const { host } = await rig();
    const st = main();
    await host.ports.store.create("client-main", "intake-chat", st);
    const got = await host.ports.store.get("client-main", "intake-chat",
      marketingChatKey("client-main", service));
    expect(got.ok).toBe(true);
    // confirmed with no verdict over all that stands: one is owed
    const door = () => marketingListMissing(host.ports.store,
      "client-main", service);
    expect(await door()).toEqual([ONCE]);
    if (!got.ok) return;
    const now = got.record;
    await host.ports.store.replace("client-main", "intake-chat", { ...now,
      review: { ...now.review!, print: marketingStandingPrint(now) } },
    got.version);
    expect(await door()).toEqual([]);
  });

  it("waits at the door while an answer is on the reader's desk",
    async () => {
      const { host } = await rig();
      const st = main();
      const offer = { ...st.floor["offer"]!,
        toRead: { question: "Is that your offer?", reply: "not sure" } };
      await host.ports.store.create("client-main", "intake-chat",
        { ...st, floor: { ...st.floor, offer } });
      expect(await marketingListMissing(host.ports.store, "client-main",
        service)).toEqual([ONCE]);
    });

  it("started, mid-chat or ready, it is asked what is new", () => {
    const st = main();
    const half = Object.fromEntries(Object.entries(st.floor).slice(0, 20));
    for (const [floor, ready] of [[{}, false], [half, false],
      [st.floor, true]] as const) {
      const owed = marketingIntakeOpen(open(st, floor, ready));
      if (service === "paid-social") {
        expect(owed).toContain("socialPages");
      }
    }
    // with the new line answered, a ready one owes nothing
    const at = st.floor["offer"]!;
    const all = service === "paid-social"
      ? { ...st.floor, socialPages: { ...at, value: "none" } } : st.floor;
    // words for logo files hold no logo: an open chat asks for the file
    const waits = all["logoFiles"] !== undefined
      && marketingIntakeLine(service, "logoFiles")?.waitsFor !== undefined;
    expect(marketingIntakeOpen(open(st, all, true)))
      .toEqual(waits ? ["logoFiles"] : []);
    // a file alone does not: the line names the one that is the logo
    const named = all["logoFiles"] && { logoFiles: {
      ...all["logoFiles"], file: LOGO_FILE.ref } };
    expect(marketingIntakeOpen({ ...open(st, { ...all, ...named }, true),
      uploads: [{ ...LOGO_FILE }] })).toEqual([]);
  });
});
