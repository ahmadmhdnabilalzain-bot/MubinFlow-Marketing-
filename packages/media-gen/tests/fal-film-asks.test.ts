// The film shot a seat asks for is refused before any call when it is
// over 1080p or its length is none the model takes (5ay). No call.
import { describe, expect, it } from "vitest";
import { planFal } from "../src";
import { request } from "./kit";

const ask = (asked: object) => planFal(request("video", {
  requestSheet: "unused",
  asked: { format: "mp4", ...asked } }),
{ sheet: 1, kind: "video", prompt: "a baker kneads dough" }, STILL,
  ["first-frame"]);
const why = (asked: object) => {
  const p = ask(asked);
  return "body" in p ? "planned" : p.message;
};
const HD = { width: 1080, height: 1920 };

/** The prepared still a film starts from. */
const STILL = [{ mime: "image/png", data: "aGk=", role: "first-frame" }] as
  never;

describe("a film shot asked of fal", () => {
  it("plans a 1080p shot of a length the model takes", () => {
    expect(why({ ...HD, lengthSeconds: 5 })).toBe("planned");
  });
  it("refuses anything over 1080p", () => {
    expect(why({ width: 2160, height: 3840, lengthSeconds: 5 }))
      .toMatch(/1080p or 720p only/);
  });
  it("refuses no length, and a length off the model's range", () => {
    expect(why(HD)).toMatch(/length in seconds/);
    expect(why({ ...HD, lengthSeconds: 90 })).toMatch(/duration/);
  });
});
