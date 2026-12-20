// LEDGER 4me: a live chat reply in Arabic passes the engine's checks
// before it is sent; what it breaks goes back to the agent.
import { describe, expect, it } from "vitest";
import { CLIENT, chatRig } from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };

describe("an Arabic reply in the chat", () => {
  it("is held back and sent again when it breaks an engine rule",
    async () => {
      const rig = await chatRig([
        () => ({ say: "أهلاً بك, كيف نساعدك؟" }),
        () => ({ say: "أهلاً بك، كيف نساعدك؟" })]);
      const s = await rig.chat.start(OPEN);
      expect(rig.seen[1]!.notice).toMatch(/Arabic in your reply/);
      expect(rig.seen[1]!.notice).toMatch(/Latin comma/);
      expect(s.ok && s.state.turns.at(-1)!.text).toBe(
        "أهلاً بك، كيف نساعدك؟");
    });
  it("is not sent at all while every try breaks the rule", async () => {
    const rig = await chatRig([() => ({ say: "شو تبي تسوي الحين؟" })]);
    const s = await rig.chat.start(OPEN);
    expect(s.ok && s.state.turns.some((t) => t.from === "agent")).toBe(false);
  });
  it("sends English and clean Arabic as they are", async () => {
    const rig = await chatRig([() => ({ say: "Hello, what do you sell?" })]);
    const s = await rig.chat.start(OPEN);
    expect(rig.seen).toHaveLength(1);
    expect(s.ok && s.state.turns.at(-1)!.text).toBe(
      "Hello, what do you sell?");
  });
  it("is not judged as Arabic when English only quotes an Arabic name",
    async () => {
      const say = "Thank you, Noor. Your name in Arabic, مخبز الباز, is "
        + "noted, and I will use it on the sign, cards, and van.";
      const rig = await chatRig([() => ({ say })]);
      const s = await rig.chat.start(OPEN);
      expect(rig.seen).toHaveLength(1);
      expect(s.ok && s.state.turns.at(-1)!.text).toBe(say);
    });
});
