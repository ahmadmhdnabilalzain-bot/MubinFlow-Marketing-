// The till's words when an order waits for a logo or a website (LEDGER
// 4lu), and both answers the client can give, through the real chat and
// the real payment door.
import { marketingOrderAsk } from "@payroll/marketing/marketing";
import { marketingChatKey } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { chatRig, CLIENT } from
  "../../marketing/tests/marketing/services/intake-chat-kit";
import { LICENCE, logoFile, named }
  from "../../marketing/tests/marketing/services/true-answers";
import { checkoutHolds } from "../src/checkout-holds";

const NONE = { logo: false, site: false };
const TAIL = "; this order stays saved, with nothing to pay until then.";
const LOGO = "Do you have one? Send it to us in the chat and we go on. "
  + `If not, we design it first${TAIL}`;

describe("the words for an order that waits", () => {
  it.each([["website", "Your website needs your logo."],
    ["organic-social", "Your content needs your logo."],
    ["paid-social", "Your ads need your logo."]])("%s", (service, first) => {
    expect(marketingOrderAsk(service, NONE)).toBe(`${first} ${LOGO}`);
  });
  it("asks search for the website, the logo first where none", () => {
    const site = "Your search work needs your website. Do you have one? "
      + "Send us its address in the chat and we go on. If not, we ";
    expect(marketingOrderAsk("search-optimisation",
      { logo: true, site: false })).toBe(`${site}build it first${TAIL}`);
    expect(marketingOrderAsk("search-optimisation", NONE)).toBe(
      `${site}design your logo first and then build your website${TAIL}`);
  });
  it("says nothing when nothing is missing", () => {
    expect(marketingOrderAsk("logo-identity", NONE)).toBe("");
    expect(marketingOrderAsk("website", { logo: true, site: false }))
      .toBe("");
  });
});

// a seat names the line it may be sent back on, and asks it back
// their licence is in hand, so only the logo holds the order
const logo = (value: string) => () => ({ say: "Thank you.",
  asksBack: "logoFiles", floor: [{ field: "licence", value: LICENCE },
    { field: "logoFiles", value }] });

describe("the client's two answers", () => {
  it("'I have none' keeps the door shut and offers the design; a logo "
    + "sent in the chat opens it at once", async () => {
    const rig = await chatRig([() => ({ say: "Hi" }), logo("none"),
      // the line was refused: the agent is asked again, and only talks
      () => ({ say: "We can design it." }),
      (i: { state: { uploads: { ref: string }[] } }) =>
        named(i.state.uploads, logo("the logo file is attached")())
    ] as never);
    const started = await rig.chat.start({ client: CLIENT, order: "o-1",
      service: "website" });
    expect(started.ok).toBe(true);
    const door = () => checkoutHolds(rig.r.ports.store, undefined)
      .readyToPay(CLIENT, { id: "o-1", service: "website",
        createdAt: "2026-12-25T00:00:00Z" });
    await rig.chat.reply(CLIENT, "I have none");
    expect(await door()).toEqual({ code: "order-waits",
      message: `Your website needs your logo. ${LOGO}` });
    // the chat was told to say so, and to start the logo questions
    expect(rig.seen.map((i) => JSON.stringify(i)).join())
      .toContain("If not, we design it first");
    await rig.chat.upload(CLIENT, [logoFile()],
      `here is my logo file. ${LICENCE}`);
    expect(await door()).toBeUndefined();
  }, 60_000);
});

describe("a website whose chat records no brand", () => {
  it("stays shut: paid, it would stop on a logo approval", async () => {
    const rig = await chatRig([() => ({ say: "Hi" }),
      () => ({ say: "Thank you.", brandSource: { kind: "none" },
        floor: [{ field: "site", value: "none" }] })
    ] as never);
    await rig.chat.start({ client: CLIENT, order: "o-1",
      service: "website" });
    await rig.chat.reply(CLIENT, "a friend drew something, no website");
    const st = await rig.r.ports.store.get(CLIENT, "intake-chat",
      marketingChatKey(CLIENT, "website"));
    expect(st.ok && st.record.brandSource?.kind).toBe("none");
    expect(await checkoutHolds(rig.r.ports.store, undefined)
      .readyToPay(CLIENT, { id: "o-1", service: "website",
        createdAt: "2026-12-25T00:00:00Z" }))
      .toEqual({ code: "order-waits",
        message: `Your website needs your logo. ${LOGO}` });
  }, 60_000);
});
