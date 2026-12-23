// The brief's "Still to settle" (W-BRIEFS): the system writes it from
// what the state shows unanswered; the agent's own section of that kind
// is dropped, and it is gone once everything is answered.
import { describe, expect, it } from "vitest";
import {
  BRIEF, CLIENT, GUARD, NEW_FLOOR, READBACK, BRAND_NONE, chatRig,
} from "./intake-chat-kit";
import { POSITION_ANSWERS } from "./intake-positioning-fixture";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const SITE_NONE = { field: "site", value: "none" };

describe("the brief's still-to-settle section", () => {
  it("lists only what is unanswered, whatever the agent wrote",
    async () => {
      const rig = await chatRig([
        () => ({ say: "Hello." }),
        () => ({ say: "Noted.", floor: [SITE_NONE, NEW_FLOOR[0]!],
          brief: [{ heading: "Goal", text: "More orders." },
            { heading: "Still to settle", text: "Site: none; "
            + `${NEW_FLOOR[0]!.field}: already answered.` }] })]);
      await rig.chat.start(OPEN);
      const r = await rig.chat.reply(CLIENT, "We have no site.");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const text = r.state.brief["Still to settle"] ?? "";
      expect(text).toMatch(/^Not yet answered: /);
      expect(text).not.toMatch(/already answered/);
      const answered = Object.keys(r.state.floor);
      expect(answered.length).toBeGreaterThan(0);
      for (const k of answered) {
        expect(text).not.toMatch(new RegExp(`\\b${k}\\b`));
      }
    });
  it("drops the agent's own section however it words the heading",
    async () => {
      for (const heading of ["Not yet answered", "Open questions",
        "Outstanding", "To be confirmed"]) {
        const rig = await chatRig([() => ({ say: "Hello." }),
          () => ({ say: "Noted.", floor: [SITE_NONE], brief: [
            { heading: "Goal", text: "More orders." },
            { heading, text: "Access, developer, start date." }] })]);
        await rig.chat.start(OPEN);
        const r = await rig.chat.reply(CLIENT, "We have no site.");
        expect(r.ok && Object.keys(r.state.brief)).toEqual(
          ["Goal", "Still to settle"]);
      }
    });
  it("is absent once every answer is given", async () => {
    const rig = await chatRig([() => ({ say: "Hello." }),
      () => ({ say: `Done? ${READBACK}`, floor: [...NEW_FLOOR,
        ...Object.entries(POSITION_ANSWERS).map(([field, value]) =>
          ({ field, value }))], brief: [
        ...BRIEF, { heading: "Still to settle", text: "Everything." }],
      brandSource: BRAND_NONE, ...GUARD })]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "Everything, in one go.");
    expect(r.ok && Object.keys(r.state.brief)).not.toContain(
      "Still to settle");
  });
});
