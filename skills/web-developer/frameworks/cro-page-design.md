# Conversion-focused page design

Use when a page must produce sign-ups, leads or sales and the design
decides how well. The cro-specialist owns hypotheses and test
statistics; you own how a page looks and works so a visitor acts.
Hooks for experiments are in [A/B hooks](ab-test-hooks.md).

Verified: 2026-12-10

## What a senior does first

Read the funnel before touching the layout: the step with the biggest
absolute loss is the one to fix. Design for the visitor's next decision,
not the company's message. [judgment]

## Order of design decisions

1. **One goal per page.** One primary action with one label. Secondary
   actions (call, WhatsApp) are visually quieter. Done when a squint
   test shows the primary action first.
2. **Above the screen fold, five things:** promise, who it is for,
   proof, the action, and what happens next. About 74% of viewing time
   is in the first two screens. [S190]
3. **Build hierarchy with size, weight, space, contrast**, in that
   order; one focal point per screen.
4. **Write the call to action as a result** ("Book my free scan"),
   not a mechanism ("Submit"), and place it after each proof block.
5. **Cut friction:** fewer fields beat fewer steps; average checkout
   had 11.3 fields and 17% of users had abandoned for complexity. [S191]
   Lead forms: ask only what the next contact needs. [judgment]
6. **Put proof near doubt:** reviews, licences, numbers, named doctors,
   delivery promise next to the point where the visitor hesitates.
7. **Match message to source:** the ad's promise equals the headline.
8. **Make the mobile path shortest:** tap to call, tap to WhatsApp,
   autofill, correct keyboard (`inputmode`, `autocomplete`). [S52]
9. **Speed is conversion:** a slow page loses the visit before the
   design is seen; see [Core Web Vitals](../playbooks/core-web-vitals.md).

## Numbers and rules of thumb

- Form fields: lead form 3 to 6; checkout under about 12 (the average
  is 11.3). [S191][judgment]
- Button: at least 44 px tall on phones [judgment]; contrast 3:1 or
  better against the page [S10].
- Reading width 60 to 75 characters; paragraphs of 3 lines on phone.
- One testimonial block with a name and a face beats five without.
- Sample size is the cro-specialist's call; a page with a few dozen
  visits a month cannot be A/B tested; use a bigger change and compare
  periods. [judgment]

## When the standard move is wrong

- Removing the navigation helps single-offer ad pages, hurts
  content-led sites where visitors compare.
- Urgency banners lower trust when false; see
  [consent and trust](consent-and-trust-design.md).
- A pop-up on arrival harms first-time paid visitors and mobile
  accessibility; use an exit or timed prompt on content pages only.
- Longer pages win for high-priced, high-doubt offers (clinic, advisory)
  and lose for low-price impulse offers. [judgment]

## Diagnose a page that is not converting

Check in this order; stop at the first fault.
1. Traffic mismatch: wrong audience or promise. 2. Tracking: does the
event fire once (see [tracking](../playbooks/tracking-implementation.md))?
3. Speed and errors on phone. 4. Message match. 5. Hierarchy and the
action. 6. Friction in the form. 7. Proof. Then propose a test.

## How this agent gets the result

- It reads the page with `site_look` and `site_speed`, and analytics
  through the linked platform where granted.
- Heatmaps and recordings are exported from the client's tool
  ([iterate from data](../playbooks/iterate-from-data.md)).
- It writes the layout change as a spec and hands the hypothesis to
  the cro-specialist.

## Failure modes

- Two equal buttons in the hero.
- Benefits written about the company, not the visitor.
- A form that moved above the proof, shaming the visitor into guessing.
- Chat widget covering the submit button.

## Worked example: Daleel Home Care

Quote page, 46% of leads become jobs, target AED 45 per job. Before:
hero image, a 9-field form, a "Submit" button. After: headline "AC
repair in Abu Dhabi, booked for today", 5 fields, "Get my quote"
button, tap-to-call bar, 4.6 rating from 540 reviews under the button.
Hand the single-change hypothesis (fields 9 to 5) to the
cro-specialist.
