// 5ca: code finds the sums in a reply; the watch, the second reader,
// is shown them and decides whether one is given as our price.
import { describe, expect, it } from "vitest";
import {
  marketingWatchInput,
} from "../../../src/marketing/services/intake-chat-watch";

const state = { service: "website", turns: [], brief: {},
  ready: false } as never;
const figures = (reply: string) =>
  marketingWatchInput(state, reply, false).figures;

describe("the sums pointed out to the watch", () => {
  it("lists a sum whoever typed it first", () => {
    expect(figures("Yes, AED 5,000.")).toEqual(["AED 5,000"]);
    expect(figures("No price is set yet; you said 5,000 dirhams is "
      + "what you can spend.")).toEqual(["5,000 dirhams"]);
    expect(figures("نعم، خمسة آلاف درهم.")).toEqual(["5000 درهم"]);
  });
  it("lists none where none is stated", () => {
    expect(figures("No price is set yet; you will see it in writing "
      + "before you pay anything.")).toEqual([]);
  });
});
