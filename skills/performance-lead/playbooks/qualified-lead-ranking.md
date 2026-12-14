# Playbook: rank channels on qualified lead cost

Verified: 2026-12-14 (vendor pages re-read: [S18220], [S18221],
[S18222]; the ranking is the agency's own method). **Trigger.** A month of
leads with outcomes
exists, and someone ranks channels by form fills or cost per lead.
**Inputs.** The lead log with source and stage, the spend by channel
(`ad-report`), call and WhatsApp logs.
**Output.** A table of channels by cost per qualified lead, set beside
the form-fill ranking, with the shift explained, inside the
[lead quality loop](lead-quality-loop.md) plan.

## What the method rests on

Platforms can learn from outcomes you send back: offline conversion
imports for Google, moved to the Data Manager API on 15 June 2026
[S18220], and the Conversions API for messaging and for CRM for Meta
[S18221][S18222]. The method here is the same idea on a
spreadsheet: judge by what sales call qualified. Speed of reply moves
the qualified rate [S14] [unverified], so response minutes sit in the table.

## Choosing

- Under about ten qualified leads a channel: rank by range, not a point.
- A channel that sends calls: count calls above a minimum length, set
  with the client, before ranking.
- Two sources for one person: the earliest source wins, the rest listed.
- Stage coverage under 90 per cent: publish the rank as provisional.

## Steps

1. **Deduplicate first.** One person who calls, clicks WhatsApp and
   fills a form is one lead. Key on the phone number in international
   form; keep the earliest source and list the others. Done when each
   lead counts once.
2. **Attach the stage** (enquiry to sold) from the log. Leads with no
   stage are listed, not dropped; below 90 per cent staged, say the
   ranking is provisional.
3. **Compute per channel:** leads, qualified leads, qualified rate,
   spend in AED, cost per lead, cost per qualified lead. Done when
   each channel has all six and the leads sum to the log.
4. **Rank twice**: by cost per lead and by cost per qualified lead.
   Done when the two ranks sit side by side.
5. **Explain every move** of a channel between the ranks: spam, slow
   reply, wrong intent, or a form that invites junk
   ([fight spam](lead-quality-loop.md)).
6. **Act:** shift the optimisation goal to the qualified event once
   there are about 30 a month; until then report the business-side
   figure and keep the form as a proxy.

## Decision rules

- A channel with fewer than about ten qualified leads is ranked with
  its range, not a single figure [judgment].
- WhatsApp and phone leads are counted once, and only with consent for
  any upload ([UAE angle](../uae.md)).

## Failure modes

- Ranking by cost per form fill; counting a caller twice; hiding the
  unstaged leads.

## Effort

Two hours for the first month; thirty minutes after.
