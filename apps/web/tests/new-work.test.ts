// An answer on the thread is not an order: a request for more work of
// ours is told apart from a fact about the business, and a request for
// a thing we do not make is told apart from both.
import { describe, expect, it } from "vitest";
import { asksNewWork, asksUnsold } from "../src/lib/new-work";

describe("a request for more of our work", () => {
  it.each(["Please add a second logo for our bakery",
    "We also need a website", "Add a short video too",
    "a letterhead please", "A presentation please",
    "Can you add a menu page on my website?",
    "Please also make a banner ad",
    "هل يمكنكم تصميم شعار ثاني أيضاً؟",
    "نريد كذلك موقع إلكتروني"])("is a new order: %s", (t) => {
    expect([asksNewWork(t), asksUnsold(t)]).toEqual([true, false]);
  });
});

describe("a request for a thing we do not make", () => {
  it.each(["a flyer please", "Can you also design a menu?",
    "Please make us a brochure too", "We also need an app",
    "Add some packaging as well", "a shop sign board please",
    "هل يمكنكم تصميم قائمة طعام أيضاً؟"])("is unsold: %s", (t) => {
    expect([asksUnsold(t), asksNewWork(t)]).toEqual([true, false]);
  });
});

describe("a fact about the business", () => {
  it.each(["+971 4 555 0182", "We are adding a new menu next month",
    "Our website is being rebuilt", "Please use the logo colours",
    "Shop sign, boxes and the delivery van", "We hand out flyers",
    "نفتح يومياً من الثامنة"])("is an answer: %s", (t) => {
    expect([asksNewWork(t), asksUnsold(t)]).toEqual([false, false]);
  });
});
