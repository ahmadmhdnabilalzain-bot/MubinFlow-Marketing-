import { describe, expect, it } from "vitest";
import { marketingIsReplying } from "../../src/marketing/release";
import { INHERITED } from "./inherited";

describe("marketingIsReplying treats an inherited name as unknown", () => {
  const unknownAlone = marketingIsReplying("no-such-class");
  const unknownTyped = marketingIsReplying("no-such-class", "no-such-type");
  it.each(INHERITED)("%s as the class id", (id) => {
    expect(() => marketingIsReplying(id)).not.toThrow();
    expect(marketingIsReplying(id)).toBe(unknownAlone);
    expect(marketingIsReplying(id, "no-such-type")).toBe(unknownTyped);
  });
  it.each(INHERITED)("%s as the payload type", (type) => {
    expect(() => marketingIsReplying("no-such-class", type)).not.toThrow();
    expect(marketingIsReplying("no-such-class", type)).toBe(unknownTyped);
  });
});
