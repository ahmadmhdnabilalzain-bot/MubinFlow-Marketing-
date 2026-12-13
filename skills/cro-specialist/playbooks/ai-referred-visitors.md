# Playbook: visitors from AI answers and agents

Verified: 2026-12-10.

Trigger: analytics shows sessions from AI assistants, the client asks
"is AI traffic worth a page change", or a page is being specified for
a brand that AI answers now name. Output: a section in a `cro-audit`
or `landing-page-spec` (named in the template), plus a segment in the
funnel. Effort: half a day to set up, then a monthly look.

How AI assistants find and cite a page, and how agents read a site,
are the [ai-search pack](../../ai-search/SKILL.md) (its agent
readiness and measurement files). This playbook starts after the
visit: what the visitor wants and what the page must do. Channel
grouping and UTM values are the
[measurement pack](../../measurement/SKILL.md) (file `utm-convention`).

## What the evidence says, and how far to trust it

- Volume is small. One analysis of 97 B2B sites found AI sources sent
  0.5 per cent of sessions; the same post says Google AI answers sit
  in Organic and app visits in Direct, so the true share is higher
  [S82]. A publisher dataset put the share under 1 per cent [S81].
- Conversion is higher where measured. The B2B set saw 2.1 per cent
  of ChatGPT visitors become leads against 0.5 per cent from Google
  Search, on roughly 100 times less traffic [S82]. The publisher set
  saw sign-up rates of 1.66 per cent from LLMs against 0.15 per cent
  from search [S81].
- Both are vendor or agency studies, one month to one year, self-
  classified conversions. Treat them as a reason to look at the
  client's own data, never as a forecast [judgment]. A secondary
  trade report says independent studies found little or no gap; not
  opened here [unverified].
- Why the visitor converts better is the studies' own guess: they
  chose to click after reading an answer [S82]. That makes the first
  screen's job different, see below.

## Steps

1. Build the segment. Done when a saved report isolates sessions with
   an AI source or medium, using the measurement pack's grouping, and
   a note lists what it cannot see (answers read without a click,
   app visits in Direct) [S82].
2. Pull 90 days: landing pages, share of sessions, conversion by
   conversion type. Done when sessions and conversions per landing
   page exist for AI against Organic and Direct.
3. Apply the size rule. Fewer than 30 conversions in the AI segment
   in 90 days: report counts only, no rate comparison, no page
   change justified by it [judgment]. Rates on small counts swing
   wildly; state the interval from
   [test statistics](../frameworks/test-statistics.md).
4. Find where they land. Expect the home page and service pages, not
   blog posts [S82]. Done when the top three AI landing pages are
   named.
5. Review those pages for a visitor who has just read an answer
   naming the brand: the answer has already explained the category,
   so the page must confirm the claim and show the next step.
   Check, in order:
   - the first screen says who it is for, what it costs or how
     pricing works, and the single action (see
     [message match](../frameworks/message-match-and-first-screen.md));
   - what the answer likely said is on the page in plain text: price
     range, hours, location, booking steps, policies; a mismatch
     reads as a lie;
   - proof near the claim
     ([trust and proof](../frameworks/trust-and-social-proof.md));
   - a fast route to a person for a buyer who arrives late in the
     decision (call, WhatsApp) beside the form.
6. Check the page is also readable by an agent: the checklist in the
   ai-search pack's agent-readiness file. Done when a test booking or
   enquiry works by keyboard alone and prices are text. That is the
   web-developer's build; you specify, they implement.
7. Test only when counts allow. Otherwise use the
   [low-traffic playbook](low-traffic-pages.md) and keep the AI
   segment as a monitored row, not a test arm.

## Decision rules

- Do not build a separate "AI landing page". The visitor lands where
  the answer linked; fix those pages [judgment].
- Do not cut the form or the proof because "AI visitors are warm".
  Warm visitors from a small sample are not a licence to drop lead-
  quality checks; compare qualified-lead rate, not form fills
  ([benchmarks](../frameworks/benchmarks-and-lead-quality.md)).
- Do not report AI traffic as paid or owned; label the source and the
  blind spots every time.
- A page change aimed at being cited (schema, headings) is the
  ai-search owner's job; do not mix it with a conversion test in the
  same page and period.

## Failure modes

- A referrer lost in a redirect or in-app browser: AI visits fall
  into Direct and the segment looks weak. Check by comparing Direct
  landing pages before and after tagging changes [S82].
- Reading one strong month as a trend. Wait for two quarters.
- Treating an agent's order or enquiry as a normal one: flag it for
  the fraud and quality checks named in the ai-search pack.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
