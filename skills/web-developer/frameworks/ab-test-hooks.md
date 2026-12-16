# A/B test hooks

Use when an `experiment-plan` from the cro-specialist asks for hooks on
a page you build.
The cro-specialist owns hypothesis and statistics (see the
[measurement](../../measurement/SKILL.md) pack); you own the hooks that
make a clean test possible.

Verified: 2026-12-06

## What to build in

1. **Stable selectors.** Give every testable element a `data-test`
   attribute (`data-test="hero-cta"`). Done when no test depends on
   generated class names.
2. **Variant by flag, not by copy.** Render the variant from a config
   object or a server flag; one file holds all variants. Done when
   switching a variant needs no markup edit.
3. **Assignment and exposure events.** Push to the data layer when a
   visitor is assigned and again when the tested element is seen:

```js
window.dataLayer = window.dataLayer || [];
dataLayer.push({ event: "experiment_exposure",
  experiment_id: "hero_cta_v1", variant_id: "b" });
```

   Checked against browser JavaScript (ES2015) syntax. Event names
   follow the measurement-plan; check the exact names with the
   marketing-analyst.
4. **Sticky assignment.** Keep the visitor's variant in a first-party
   cookie or storage for the test length, so a return visit sees the
   same variant. Only set it after consent where the tool counts as
   non-essential. See [consent](consent-and-data-layer.md).
5. **Same URL, same tracking.** Variants must fire the same conversion
   events; a variant that drops a tag poisons the result.
6. **Kill switch.** One flag turns the experiment off and returns the
   control. Done when you have switched it and seen the control.

## Choosing the method

- **Server-side or build-time variants** (two static files, or a flag
  read before render): no flicker, best for speed and layout shift;
  needs a developer to build each test.
- **Client-side tools**: quicker to launch but can flash the control
  before the variant applies, hurt layout shift and add script weight.
  A tool's own SDK notes that initialising after render can flicker.
  [S144]
- Rule: use server-side for anything above the fold and for any page
  whose LCP is borderline; use client-side only for below-the-fold
  text and colours on a page with good field metrics. [judgment]

## Tool landscape

Google Optimize ended on 30 September 2023; Google named AB Tasty,
Optimizely and VWO as its partners. [S143] GrowthBook is an open-source
option with SDKs. [S144] Do not recommend a tool; implement the hooks and
let the cro-specialist and the client choose.

## Limits you should state

- No variant may undermine accessibility, privacy or trust: none
  lowers contrast or text size below the AA target, removes a focus
  state or label, hides or pre-ticks a consent choice, hides a price
  or fee, or adds a countdown, scarcity claim or false urgency. Check
  each variant against [accessible design](accessible-design.md) and
  [consent and trust](consent-and-trust-design.md) before launch, and
  stop the test the day one does. [judgment]
- Record the result with its limits: sample size, dates, segments
  read, device split, and any tag or cache fault met. A result
  without them is not handed over. [judgment]
- A test needs traffic. Do not build a variant for a page with a few
  dozen visits a month; tell the cro-specialist to test sequentially or
  to use a larger change. [judgment]
- Never test price, regulated claims or consent wording without client
  client approval of every variant.
- Cache layers can serve one variant to everyone; bypass the cache for
  the experiment cookie, or serve variants from the edge.

## Failure modes

- Sample ratio mismatch (traffic not 50/50 by more than chance):
  usually a bot filter, redirect or cache fault. Stop and check
  before reading results.
- Variant B passes mobile but breaks Arabic layout: test each variant
  in both languages.
- Test left running after the winner ships: add an end date in the
  hand-over notes.
