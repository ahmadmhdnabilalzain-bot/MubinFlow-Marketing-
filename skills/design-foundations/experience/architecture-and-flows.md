# Information architecture, flows and friction

Use when planning a sitemap, a navigation, a booking or checkout flow,
or when users drop out of a flow.

Map: structure from "Architecture"; labelling from "Labels"; flows from
"Flows"; friction from "Friction"; method from "Method".

Verified: 2026-12-14

## Architecture

- Organise by the visitor's task, not by the company's departments.
  Card-sort the page list by the words customers use: an open sort
  needs at least 15 people, a counted one 30 to 50; test the result
  with a tree test, not a closed sort [S17803].
- Depth: at most 3 levels; a page reachable in 3 taps from the home
  page. Breadth: 5 to 7 top-level items [judgment].
- One page, one job. A service page answers: what, for whom, how much,
  how to book, why trust you.
- URLs and labels in both languages: `/ar/` and `/en/` mirrors with
  hreflang links to each other; one concept, one label per language.
- Navigation stays visible on a desktop; a hamburger is for phones
  [S17804].
- Home page: value statement, two or three paths (by task), proof, a
  contact. It is a directory, not a brochure.
- Search for sites with more than about 30 pages or any catalogue.
  [judgment]

## Labels

- Verbs for actions ("Book", "Call", "Get a quote"); nouns for places.
- Avoid "Learn more" and "Click here": name the target ("See the menu");
  a vague label has low information scent [S17805].
- Same label everywhere for the same thing. Check the Arabic label is
  natural in the Gulf, not a literal translation.
- Menu names under 14 characters on phones.

## Flows

- Draw the flow as steps from entry to done; count taps and fields.
- Short flow: 3 steps or fewer for booking an appointment; checkout
  about 5 steps in the average e-commerce site [S61] but fewer is better.
- Guest checkout by default; account creation after the order.
- Show total cost (delivery and fees in AED) before the last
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

## Decision rules

- Navigation structure: flat (one level, 5 to 7 items) when the offer
  is one service with a few pages; two levels with a mega menu or a
  sheet when there are over 30 pages or a catalogue; add search at the
  same point. Hamburger menu only on phones; on desktop show the
  items. [judgment]
- Flow length: count fields and taps, then cut the step that no
  decision needs. A booking is done at 3 steps or fewer; a purchase
  needs a guest path. Where the order needs identity, ask for it last.
- Single page flow against multi-step: one page when under about 7
  fields; steps when there are 8 or more fields or a branch, with a
  progress cue that shows steps left and a way back that keeps entries.
- Language switch: a link on every page to the same page in the other
  language, never to the home page; both URLs in `hreflang`.

## Traps

- A nav built around internal teams ("Solutions", "Resources"): the
  visitor looks for the task and leaves. Test labels with task walks by the
  reviewer seats, written as the audience would search.
- Search that returns nothing for a word in one language when the
  catalogue holds it in the other: index Arabic and English names for
  each item.
- A flow that loses entries on "back" or on a language switch.
- A confirmation page with no next step: add the reference, the time
  and what to bring.
- Counting a fix by its design effort rather than users reached times
  severity: the footer link nobody sees costs the same as the checkout
  field everybody sees.

## Choosing

- Card sort, then tree test (open card sort for a new site; tree test
  to check an existing menu): fits a site with 20 or more pages and
  mixed audiences. Does not fit a five-page site; one walk-through
  with real task wording is enough.
- Funnel numbers and recordings, then fix: fits a live flow with
  traffic. Does not fit a launch week with no data; use a task walk
  by the reviewer seats, and fix the stalls you see.
- Prototype in HTML (the method above) against a click-through in a
  design tool: HTML tests real keyboards, phone widths and Arabic
  text; a click-through is faster for a first look at labels.
