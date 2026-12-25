// Logo first, then website, then search (LEDGER 5dq): a website is not
// closed for a client who has no logo.
import { describe, expect, it } from "vitest";
import { marketingIntakeLine, marketingLineRefusal }
  from "../../../src/marketing/services/intake-lines";

describe("a website for a client with no logo", () => {
  it.each(["none", "we have no logo yet"])("%s does not close the logo "
    + "line", (value) => {
    expect(marketingLineRefusal(
      marketingIntakeLine("website", "logoFiles")!, value)).toBeDefined();
  });
});
