// LEDGER 4kl, 4qq, 4ru: every reply the intake chat shows a client, and
// every brief section the agent keeps, passes the owner-terms gate at
// the chat's exit; what it breaks goes back to the agent, once fixed it
// is shown.
import { describe, expect, it } from "vitest";
import { CLIENT, chatRig } from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1",
  service: "website" as const };

describe("the owner terms at the exit of a chat reply", () => {
  it("sends back a reply that says AI and shows the fixed one",
    async () => {
      const rig = await chatRig([
        () => ({ say: "Tests are put to AI assistants every month." }),
        () => ({ say: "Tests are put to smart assistants every month." })]);
      const s = await rig.chat.start(OPEN);
      expect(rig.seen[1]!.notice).toMatch(/owner terms refused/);
      expect(rig.seen[1]!.notice).toMatch(/4kl/);
      expect(s.ok && s.state.turns.at(-1)!.text).toBe(
        "Tests are put to smart assistants every month.");
    });
  it("lets AI stand in a sentence about integrating AI tools",
    async () => {
      const say = "The system integrates with the AI tools you use.";
      const rig = await chatRig([() => ({ say })]);
      const s = await rig.chat.start(OPEN);
      expect(rig.seen).toHaveLength(1);
      expect(s.ok && s.state.turns.at(-1)!.text).toBe(say);
    });
  it("sends back a reply that names a price", async () => {
    const rig = await chatRig([
      () => ({ say: "The price is AED 900 a month." }),
      () => ({ say: "Pricing is settled separately." })]);
    const s = await rig.chat.start(OPEN);
    expect(rig.seen[1]!.notice).toMatch(/4qq/);
    expect(s.ok && s.state.turns.at(-1)!.text).toBe(
      "Pricing is settled separately.");
  });
  it("sends back a draft brief that says AI", async () => {
    const rig = await chatRig([
      () => ({ say: "Hello." }),
      () => ({ say: "Noted.", floor: [{ field: "site", value: "none" }],
        brief: [{ heading: "Goal",
          text: "Be quoted by AI assistants." }] }),
      () => ({ say: "Noted.", floor: [{ field: "site", value: "none" }],
        brief: [{ heading: "Goal",
          text: "Be quoted by smart assistants." }] })]);
    await rig.chat.start(OPEN);
    const s = await rig.chat.reply(CLIENT, "We want more orders.");
    expect(rig.seen[2]!.notice).toMatch(/owner terms refused/);
    expect(s.ok && s.state.brief["Goal"]).toBe(
      "Be quoted by smart assistants.");
  });
  it("is not shown at all while every try breaks a term", async () => {
    const rig = await chatRig([() => ({ say: "Our AI writes it." })]);
    const s = await rig.chat.start(OPEN);
    expect(s.ok && s.state.turns.some((t) => t.from === "agent"))
      .toBe(false);
  });
  it.each([["how much is it?", /price is set yet/],
    ["كم السعر؟", /لم يُحدَّد السعر/],
    ["we open at nine", /have your message/]])(
    "never leaves a client who spoke without an answer: %s",
    async (words, want) => {
      const rig = await chatRig([() => ({ say: "Hello." }),
        () => ({ say: "Our AI writes it." })]);
      await rig.chat.start(OPEN);
      const r = await rig.chat.reply(CLIENT, words);
      expect(r.ok).toBe(false);
      const st = await rig.chat.state(CLIENT);
      if (!st.ok) throw new Error("no state");
      const last = st.record.turns.at(-1)!;
      expect(last.from).toBe("agent");
      expect(last.text).toMatch(want);
      expect(last.text).not.toContain("AI");
      expect(st.record.ready).toBe(false);
    });
});
