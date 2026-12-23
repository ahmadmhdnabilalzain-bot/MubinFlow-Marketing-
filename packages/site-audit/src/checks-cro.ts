// Conversion checks on a page's markup: a call to action early in the
// page, forms that ask for too much, and trust marks on the home page.
// They report what the markup shows and what to try; they never say a
// change will raise enquiries (the audit sees no analytics).
import type { Bag } from "./rules";
import type { Facts } from "./types";

/** First call to action later than this many body elements is "late". */
export const FOLD_ELEMENTS = 60;
/** A form with more visible fields than this is called long. */
export const LONG_FORM = 6;

const shop = (p: Facts) => p.extras.buy;

function action(bag: Bag, p: Facts, home: boolean): void {
  const url = p.finalUrl;
  const needs = home || p.formCount > 0 || shop(p);
  const c = p.extras.cta;
  if (c === null) {
    if (needs) bag.add("cro-cta-missing", { url, element: "a, button",
      value: "none found" });
  } else if (c.position > FOLD_ELEMENTS) {
    bag.add("cro-cta-below-fold", { url, element: c.element,
      value: `element ${c.position} of the body` });
  }
}

function forms(bag: Bag, p: Facts): void {
  for (const n of p.extras.formFields) {
    if (n > LONG_FORM) bag.add("cro-form-long", { url: p.finalUrl,
      element: "form", value: `${n} fields` });
  }
}

/** Conversion checks for one page; `home` is the start page. */
export function croChecks(bag: Bag, p: Facts, home: boolean): void {
  action(bag, p, home);
  forms(bag, p);
  if (home && p.extras.trust.length === 0) bag.add("cro-no-trust-marks", {
    url: p.finalUrl, element: "body", value: "none of 5 kinds" });
}
