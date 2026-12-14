# Framework: zero-click results and AI answers

Verified: 2026-12-06.

Use when: a client asks why clicks fell while rankings held, whether to
chase AI answers, or how to forecast informational traffic. The craft
of being cited by AI assistants is in the shared
[ai-search](../../ai-search/SKILL.md) pack; read it for tactics.

## What the evidence says

None of the published panel or keyword studies is a UAE study; their
figures are left out of this file on purpose. Read the direction, not a
number. [judgment]

- Browser-panel studies found people click a normal result less often
  when an AI summary is shown, and rarely click links inside it. [S44]
- Clickstream studies found a rising share of Google searches that end
  without a click. [S89][S90]
- Keyword-set studies found lower click rates at position one where an
  AI overview appears; the baseline is a forecast, so it is correlation.
  [S91][S92]
- The UAE fact comes from the client's own Search Console: compare click
  rate by position, with and without the feature, for the same queries
  over the same weeks, and say the sample size. Get it on the day.

- Quote none of these to a client without the method caveat.
- Google states AI features rest on core ranking and quality systems,
  that a page must be indexed and snippet-eligible, and that no special
  markup, text file or `llms.txt` is needed. [S30][S36]
- Google also says that, from its perspective, answer-engine and
  generative-engine optimisation are still SEO. [S30]

## What changes in practice

1. Informational head terms lose clicks first; transactional and local
   terms hold up better [judgment]. Value informational clusters by
   assisted conversions and brand lift, not raw clicks.
2. Impressions can rise while clicks fall. Report both, with CTR, and
   explain it before the client finds it.
3. Being cited inside an AI answer is a visibility win without a
   guaranteed click; track it where tools allow, as a separate
   metric from organic clicks.
4. Pages that add something an answer cannot (a price list, a booking
   step, a tool, original data, a named expert) keep their value.

## Controls and risks

- `nosnippet` and `max-snippet` limit text use, including in AI features;
  they cost clicks in normal results too, so apply only to content that
  must not be excerpted. [S16]
- Do not create separate pages for every follow-up question just to
  appear in AI answers: Google names that as scaled content abuse. [S30]

## What to do for a client

1. Split the report: non-brand clicks by intent type (informational,
   commercial, transactional, local).
2. For informational clusters whose clicks fell, check whether impressions
   held and an AI answer now appears; mark "answer-affected".
3. Shift effort toward pages with a conversion step, and make
   informational pages earn their place through clear next steps.
4. Keep factual pages accurate and current; assistants quote what is
   clear and dated.
5. Reset forecasts for informational traffic downward and say so
   ([forecasting](forecasting-testing.md)).

## Worked mini-example

Daleel's article "why is my AC leaking water" kept 1,900 monthly
impressions (illustrative) but clicks fell by a third over a year, with
an AI answer shown. The page now opens with a three-step diagnosis, then
a "book a technician in Abu Dhabi" block with a WhatsApp link. Click
volume is lower than before, but bookings from the page are measured and
reported instead of traffic alone.


## Choosing the response

- Brief: informational head terms losing clicks. Keep the page,
  add a conversion step, and value it on assisted conversions; do not
  chase the answer box with new pages.
- Brief: transactional or local terms. Little change; protect the
  Business Profile and service page first.
- Brief: client wants to block AI features. Explain the cost
  (links and impressions go too) and use the Search Console setting
  or `max-snippet` for single pages only; both also limit
  use as direct input to AI Overviews and AI Mode [S16][S12202].
- Brief: forecast needed. Lower informational forecasts, show the
  range, and measure the UAE effect in the client's own Search
  Console.
