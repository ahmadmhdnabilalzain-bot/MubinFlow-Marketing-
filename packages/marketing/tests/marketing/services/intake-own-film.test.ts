// A client who advertises their own YouTube video adds the film file and
// says it is the same film: asked only then (the ad waits, not the order).
import { describe, expect, it } from "vitest";
import { marketingIntakeLine, marketingLineSkipped }
  from "../../../src/marketing/services/intake-lines";

const skipped = (channels: string) => marketingLineSkipped({
  service: "paid-social", sector: "software",
  floor: { channels: { value: channels, said: "0" } } } as never,
marketingIntakeLine("paid-social", "youtubeFilmSame")!);

describe("the same-film line", () => {
  it("is asked only when YouTube is chosen", () => {
    expect(skipped("YouTube and Instagram")).toBe(false);
    expect(skipped("Instagram only")).toBe(true);
  });
});
