import { describe, expect, it } from "vitest";
import { pascal, slug } from "../src/names";

describe("names", () => {
  it("makes a code-safe component name", () => {
    expect(pascal("Dune wave")).toBe("DuneWave");
    expect(pascal("3 dunes")).toBe("Embed3Dunes");
    expect(pascal("--")).toBe("Embed");
  });
  it("makes an id", () => {
    expect(slug("Dune wave!")).toBe("dune-wave");
    expect(slug("")).toBe("embed");
  });
});
