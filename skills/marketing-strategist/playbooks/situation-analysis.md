# Playbook: situation analysis

Verified: 2026-12-14 (method file; the Choosing and traps sections added
today are the agency's own judgment, no vendor page governs it).

Produces the `research-dossier` ([template](../templates/research-dossier.md)).

## Trigger

A signed-off `client-brief` arrives, or a quarterly refresh begins
([review and refresh](review-refresh.md)).

## Inputs

Artifacts consumed: `client-brief`; `measurement-plan` v1 (what can be
measured today and the baseline) where signed. On a refresh also
`performance-report`, `client-update` and the SEO specialist's
`keyword-map`.

`client-brief` with baseline; `measurement-plan` v1 if signed; access to
the client's ad accounts, analytics, Search Console, Business Profile and
CRM or booking records.

## Steps

1. **Name the binding limit, then restate the goal as arithmetic.**
   Check capacity first (staff, doctor sessions, stock, delivery): if
   the goal sits at or above capacity, the plan is a throttle, not a
   push, and cost arithmetic comes second. Write goal, deadline, budget and
   current run rate on one line, then compute the gap per month. Done
   when a reader can see what must change and by how much. If the
   budget cannot plausibly close the gap, record that now; it shapes
   every later step.
2. **Audit what the client already has.** List every owned channel with
   its last 90 days of numbers: traffic, leads, bookings, reviews,
   followers, email list size. Mark each figure measured, reported by the
   client, or missing. Done when no channel row is blank.
3. **Reconstruct the funnel from records.** Take the last 90 days of
   orders, bookings or enquiries and trace source, conversion and
   revenue. Where tracking is absent, rebuild from phone logs, WhatsApp
   counts and CRM exports and label the result an estimate with its
   error margin. Done when you hold a funnel with a baseline per stage.
3b. **Find where demand leaks.** Run
   [funnel diagnosis](../frameworks/funnel-conversion-diagnosis.md):
   page speed on mobile, page match, form or checkout, call and chat
   handling, follow-up and show-up. Done when each leak has a value per
   point and an owner, and the first fix is named.
4. **Size the category.** Use [market sizing](../frameworks/market-sizing.md):
   one top-down and one bottom-up estimate. Done when they land within a
   factor of 2 or the gap is explained.
4b. **Costed reach test.** For a niche, a platform's reach figure is
   relative size, not people. Do not size the audience from it.
   1. Propose a small costed reach test, run only once the client
      approves the spend: a stated spend over a stated
      number of days, and the unique people it reached (from the
      platform's own reach count for that campaign).
   2. Cost per person = spend over unique people. Note the average
      frequency of the test.
   3. Cost to reach the share wanted at the frequency wanted = audience
      x share x cost per person x (frequency wanted over test
      frequency).
   4. Verdict against the budget: fits, or the share the budget can
      reach instead.
   Apply by reading: `scripts/test-math.mjs reach '<json>'`. Done when the
   cost per person, the cost to reach the share and the verdict are
   written. Worked case:
   [Badiya Tours](../examples/odds-and-reach-badiya-tours.md). Used
   with [market sizing](../frameworks/market-sizing.md).
5. **Read demand.** Run the [market read](market-read-traffic.md) for
   rivals' footprint and traffic ranges. Pull search volumes and trend
   for the category's head terms and the client's brand, in English and
   Arabic (see [research methods](../frameworks/research-methods.md)).
   Done when you know seasonality shape, the Arabic share and the
   brand-search level.
6. **Profile the customer.** Run the
   [audience playbook](audience-segmentation.md). Done when segments,
   jobs and entry points are written down with their evidence grade.
7. **Profile competitors.** Run the
   [competitor playbook](competitor-analysis.md). Done when five to
   eight rivals are mapped with offers, live ads and share of search.
8. **Check the company.** Read capacity, margin per product, best
   customers, what they refuse to do and the sales process from the intake
   talk and their files; ask in the open talk for what is missing, and mark
   the rest assumed. Done when you know the unit economics that bound the
   plan: contribution per sale, capacity and payback (method in the
   [measurement](../../measurement/SKILL.md) pack, unit economics file).
9. **Write the diagnosis.** Name the one to three obstacles that
   explain the gap (see [strategy kernel](../frameworks/strategy-kernel.md)).
   Done when each obstacle cites evidence from steps 1 to 8.
10. **List unknowns.** For each gap in evidence, record the test or
    data request that closes it and who owns it. Done when every
    unknown has an owner and a date.

## A client who gave only a website

The brief is signed awaiting the client; the dossier starts all the same.
Never stop, never escalate a missing answer: the signed brief's questions
already ask it, and the account manager is never asked to chase it.

1. Research from public sources what is not the client's alone: the
   market and its size as a range, search demand, seasonality, the
   leaders and the field, the customer's questions and words, the
   regulatory frame, and the client's own public footprint (site,
   profiles, reviews). Done when each section that can be public is full.
2. Write "Not known:" for each value only the client holds, with what
   would make it known and who is asked, and name the question of the
   brief it points at. Done when no client figure is invented, however
   plausible, and none is left blank.
3. State the goal arithmetic as far as it goes: the goal in words, the
   date and budget "Not known:". The binding limit is "Not known:" while
   capacity and budget are; say what would settle it.
4. Leave what needs a value to mean anything (the targets, the budget
   split) to the documents that wait for it; the engine names the fields.

## Choosing

- Client with data: read the data first, then the market; no desk tour.
- Client who gave only a website: the website route above, with
  assumptions marked.
- Quarterly refresh: only what changed; carry forward the rest with its
  date.
- Local service: costed reach test and counted rivals; no national figures.
- Regulated sector: the compliance owner reads the findings that touch
  claims.

## More traps

- A dossier with sources undated.
- Findings that no decision uses.

## Decision points

- Tracking missing or wrong: stop at step 3, raise it with the
  Marketing Analyst, and plan the first 30 days as measurement first.
- Fewer than 30 conversions a month on a channel: do not read rates from
  it; use ranges and mark `[judgment]`.
- Client numbers contradict platform numbers by more than 25%: trust
  the client's bank or booking records, report the gap, find the cause.
  [judgment]
- Category demand is shrinking or flat: the plan is share gain or new
  demand; say which, because it changes the channel mix.

## Quality gate

Every number in the dossier has a source tag, a grade (measured,
benchmarked, inferred, assumed) and a date. The diagnosis could be
wrong in a stated way. The goal arithmetic appears on page one.

## Failure modes

- Dossier as encyclopedia: forty pages and no diagnosis. Detect: cannot
  state the obstacle in two sentences. Fix: cut to what changes a
  decision.
- Platform-reported results taken as truth. Detect: platform
  conversions exceed the client's booked jobs. Fix: reconcile first.
- Competitor envy: copying a rival's channel because it looks busy.
  Detect: no evidence the rival's spend works. Fix: use share of search
  and review velocity as outcome proxies.
- Only English demand read for a bilingual market. Fix: query both.

## Effort

Two to four working days for a new account; one day for a refresh.
Data access is the usual delay: ask for it on day one. Interviews,
if any, are the client's own to run.
