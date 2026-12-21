import { describe, expect, it } from "vitest";
import { chatStandIn } from "../src/server/chat-standin";

// The stand-in intake people are for browser walks only: they need the
// asking flag and the development sign-in, and never run in production.
describe("the intake chat stand-in", () => {
  const on = { MARKETING_CHAT_STANDIN: "1", MARKETING_DEV_SIGNIN: "1" };
  it("is off unless asked for with the development sign-in", () => {
    expect(chatStandIn({})).toBeNull();
    expect(chatStandIn({ MARKETING_CHAT_STANDIN: "1" })).toBeNull();
    expect(chatStandIn({ MARKETING_DEV_SIGNIN: "1" })).toBeNull();
  });
  it("is refused in production", () => {
    expect(chatStandIn({ ...on, NODE_ENV: "production" })).toBeNull();
  });
  it("is on when asked for in development", () => {
    expect(chatStandIn(on)).not.toBeNull();
  });
});
