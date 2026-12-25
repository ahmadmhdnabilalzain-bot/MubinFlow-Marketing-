// We send to no list (4uf), and no person of ours releases work: there
// is no path that holds a send for a person or carries a released one.
import { describe, expect, it } from "vitest";
import * as marketing from "../../../src/marketing";

describe("a send to a list", () => {
  it("has no pass, hold or release that could carry it", () => {
    const names = Object.keys(marketing).filter((n) =>
      /^marketing(CarrySend|HoldSend|Send(Pass|End|Of|Class|Done))/
        .test(n) || /^marketing(SendReleased|Messages)/.test(n));
    expect(names).toEqual([]);
  });
});
