// A reply carries a fixed id made of the messages it answers, and the
// store takes it once: a turn run again after a death says nothing twice.
import { describe, expect, it } from "vitest";
import { marketingIntakeChat } from "../../../src/marketing";
import { scripted, verdicts } from "./intake-chat-kit";
import { t9Rig } from "./t9-kit";

const KEY = "demo-bakery/website";

describe("one reply, one id", () => {
  it("is stored once, however often the turn is run", async () => {
    const r = await t9Rig();
    const s = scripted(() => ({ say: "We open at nine.", floor: [],
      ready: false }));
    let id: string | undefined;
    const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
      reviewer: verdicts().reviewer, replyId: () => id });
    await chat.start({ client: "demo-bakery", order: "j1",
      service: "website" });
    id = "demo/website/m1";
    await chat.reply(KEY, "When do you open?");
    await chat.resume(KEY);
    const got = await chat.state(KEY);
    const mine = (got.ok ? got.record.turns : []).filter((t) =>
      t.reply === "demo/website/m1");
    expect(mine.map((t) => t.text)).toEqual(["We open at nine."]);
    id = "demo/website/m2";
    await chat.resume(KEY);
    const after = await chat.state(KEY);
    expect((after.ok ? after.record.turns : []).filter((t) => t.reply)
      .map((t) => t.reply)).toEqual(["demo/website/m1", "demo/website/m2"]);
  });
});
