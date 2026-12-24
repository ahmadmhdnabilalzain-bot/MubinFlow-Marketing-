// An answer on the thread is not an order: a request for more work is
// told apart from a fact about the business.
import { describe, expect, it } from "vitest";
import { asksNewWork } from "../src/lib/new-work";

describe("asksNewWork", () => {
  it.each(["Can you also design a menu?",
    "Please add a second logo for our bakery",
    "We also need a website", "Add a short video too",
    "هل يمكنكم تصميم شعار ثاني أيضاً؟",
    "نريد كذلك موقع إلكتروني"])("is a new order: %s", (t) => {
    expect(asksNewWork(t)).toBe(true);
  });
  it.each(["+971 4 555 0182", "We are adding a new menu next month",
    "Our website is being rebuilt", "Please use the logo colours",
    "Shop sign, boxes and the delivery van", "نفتح يومياً من الثامنة",
  ])("is an answer: %s", (t) => {
    expect(asksNewWork(t)).toBe(false);
  });
});
