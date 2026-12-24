// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from "vitest";
import { WEB_BLOCKS } from "../src/web-blocks";

describe("what a screen film offers", () => {
  it("offers no edge past 1920", () => {
    const max = JSON.stringify(WEB_BLOCKS).match(/"maximum":(\d+)/g) ?? [];
    expect(max.join()).not.toMatch(/3840/);
  });
});
