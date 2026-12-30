// The chat notes the order rows were first recorded in, so the client
// reads them so whatever order a store hands the keys back in.
import { marketingChatKey } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingBriefHash, marketingBriefShown,
} from "../../../src/marketing/services/intake-chat-brief";
import { CLIENT, chatRig } from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const say = (heading: string) => () => ({ say: "Noted.",
  brief: [{ heading, text: `${heading} as said` }] });
const site = () => ({ say: "Noted.",
  floor: [{ field: "site", value: "none" }] });

describe("the order of the draft's headings", () => {
  it("is the order first recorded, kept on the record", async () => {
    const rig = await chatRig(
      [() => ({ say: "Hi" }), site,
      say("What we sell"), say("Audience")] as never);
    await rig.chat.start(OPEN);
    await rig.chat.reply(CLIENT, "no site");
    await rig.chat.reply(CLIENT, "cakes");
    const r = await rig.chat.reply(CLIENT, "families");
    if (!r.ok) throw new Error(r.message);
    const got = await rig.r.ports.store.get(CLIENT, "intake-chat",
      marketingChatKey(CLIENT, "website"));
    if (!got.ok) throw new Error(got.message);
    const stored = got.record;
    expect(stored.rowOrder?.brief)
      .toEqual(["What we sell", "Audience", "Still to settle"]);
    const back = { ...stored, brief: Object.fromEntries(
      Object.entries(stored.brief).sort()) };
    expect(Object.keys(back.brief)[0]).toBe("Audience");
    expect(marketingBriefShown(back)).toBe(marketingBriefShown(stored));
    expect(marketingBriefHash(back)).toBe(marketingBriefHash(stored));
  });
});
