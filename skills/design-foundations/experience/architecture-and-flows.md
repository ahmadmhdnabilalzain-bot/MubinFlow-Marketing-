# Information architecture, flows and friction

Use when planning a sitemap, a navigation, a booking or checkout flow,
or when users drop out of a flow.

Map: structure from "Architecture"; labelling from "Labels"; flows from
"Flows"; friction from "Friction"; method from "Method".

Verified: 2026-12-13

## Architecture

- Organise by the visitor's task, not by the company's departments.
  Card-sort the page list by the words customers use.
- Depth: at most 3 levels; a page reachable in 3 taps from the home
  page. Breadth: 5 to 7 top-level items [judgment].
- One page, one job. A service page answers: what, for whom, how much,
  how to book, why trust you.
- URLs and labels in both languages: `/ar/` and `/en/` mirrors with
  hreflang links to each other; one concept, one label per language.
- Home page: value statement, two or three paths (by task), proof, a
  contact. It is a directory, not a brochure.
- Search for sites with more than about 30 pages or any catalogue.
  [judgment]

## Labels

- Verbs for actions ("Book", "Call", "Get a quote"); nouns for places.
- Avoid "Learn more" and "Click here": name the target ("See the menu").
- Same label everywhere for the same thing. Check the Arabic label is
  natural in the Gulf, not a literal translation.
- Menu names under 14 characters on phones.

## Flows

- Draw the flow as steps from entry to done; count taps and fields.
- Short flow: 3 steps or fewer for booking an appointment; checkout
  about 5 steps in the average e-commerce site [S61] but fewer is better.
- Guest checkout by default; account creation after the order.
- Show total cost (including VAT, delivery, fees in AED) before the last
  step; surprise cost is a leading reason to abandon. [judgment]
- Every step: a single primary action, a way back, progress shown.
- Entry points: ads and social links land on the page for that offer,
  not the home page; the form is on that page.
- Confirmation: reference, what happens next, how to change or cancel,
  a calendar link.

## Friction

Remove it where it costs, keep it where it protects.

- Remove: fields (see [forms](../phone/forms-and-keyboards.md)), forced
  sign-up, captcha before trust, pop-ups, loading waits, off-page
  redirects, unclear price.
- Keep: confirmation on irreversible acts, double entry only for email
  on sign-up, consent choices stated plainly.
- Find it: funnel steps with drop rate, session recordings, rage taps,
  and the blind task visitors check.
- Rank fixes by users affected times severity times ease.

## Method

1. List the entry points and the goal events.
2. Map the happy path, then the three commonest failures (wrong input,
   no stock, payment declined).
3. Prototype in HTML at 360 and 1440; walk it with the task visitors.
4. Fix the stalls; run again.
