# Pre-delivery quality gate

Verified: 2026-12-14. Updates are prepared and timed before the event
[S15510]; the review after it is blameless, with tracked actions
[S15511]. Dates and limits are house rules [judgment].

## Trigger

A deliverable is signed off by its signer and is about to go to the
Account Manager for review, or straight to the client or a channel.

## Inputs

The task brief and its definition of done, the signed output with
version, the sign-off record, the client's constraints, the permit or
filing status, the tracking status.

## Steps

1. **Match to the brief.** Compare the output to each line of the
   definition of done. Done when each line is marked pass or fail with
   evidence (link or quote).
2. **Check the sign-off.** The accountable agent in
   `org/artifacts.json` signed this version; the version in the folder
   is the version signed. Done when sign-off id and version match.
3. **Check the facts that must not be wrong**: prices, offer dates,
   phone numbers, addresses, URLs, brand names, legal or tax statements
   against the `client-brief` or the client's written confirmation.
   Done when each fact has a source.
4. **Check the constraints**: regulated claims reviewed by the client's
   authorised person; permit or licence number on the material where
   one applies ([UAE](../uae.md)); languages correct; right-to-left
   layout intact for Arabic; no restricted words.
4a. **Price digits, read twice.** Every price, discount, date and phone
   number is matched digit by digit against the client's price list by
   two automated readers working apart (Arabic numerals and Western
   numerals both). A mismatch of one digit (99 for 990) is a stop. The
   same file used in several places is matched in each place.
5. **Check technical readiness**: links work and carry tracking
   parameters; forms submit; events fire in a test; image sizes and
   file formats match the channel; file names follow
   [documentation standards](../frameworks/documentation-standards.md).
6. **Check the plan**: dependencies delivered, the delivery date fits
   the calendar, nothing publishes during a closed day for the client.
7. **Decide**: pass (move to delivered and hand to the Account
   Manager), or fail (back to in progress with a numbered fix list and
   a new due date). Done when the decision and reasons are recorded.

## Generated media and waste

Before paid generation: the signed plan confirms brief, colours,
words, sizes and rights. After each batch, record passed and failed per
item with cause in the ledger
([budget](../frameworks/budget-and-commercials.md)); compute the
first-shot rate and the waste in AED. A re-run of a failed item is
planned only with cause and fix named; re-run the failed items alone,
never the batch.

## Small numbers

A gate rate comes from a handful of items. Report it so a reader sees
how little it rests on [judgment]:

- Show every rate with its counts: "3 of 4", never "75%" alone.
- Below about 30 items the rate is indicative. Give a range (a Wilson
  or exact interval, [intervals](../../measurement/intervals.md);
  method in [small-sample decisions](
  ../../measurement/small-sample-decisions.md); not copied here).
- Never compare two rates from samples of a few items; one more item
  moves each by many points.
- Say what a larger sample would change: the range narrows, and a
  comparison becomes possible.
- Worked case (invented): the gate caught 3 of 4 planted faults. Report
  "3 of 4 caught; indicative; the range is wide (roughly 30 to 95 per
  cent at 95 per cent confidence). With 30 planted faults the range
  would be about 30 points wide." Do not write "75 per cent effective".

## Decision points

- One minor failure on a non-regulated item: the owner fixes within
  the day; do not reject the whole item.
- Any failure on a regulated claim, a price or a tracking link: stop;
  nothing leaves.
- The client asks to skip the gate "just this once": decline politely
  to the Account Manager; offer a faster gate (30 minutes, same day)
  instead [judgment].
- Gate fails twice for the same owner on the same item: check the
  brief, then escalate to the signer.
- Weekend or holiday delivery: the gate runs whenever the item is ready.

## Quality gate

[Pre-delivery checklist](../checklists/pre-delivery-gate.md) is
complete with evidence for each line; the Project Manager does not
review creative quality (the Creative Director does) or strategy, only
conformity to brief, facts, constraints and readiness.

## Output

Gate record (pass or fail with the checklist) attached to the task;
state moved to delivered or back to in progress.

## Failure modes

- A rubber stamp: all items "pass" without evidence.
- Gate used to second-guess creative taste. Send questions to the
  Creative Director.
- Gate skipped on small posts, where wrong prices appear.
- Gate run on a version that is not the final one.

## Effort

10 to 20 minutes per item; batches of similar items 5 minutes each.

## Choosing

Pick the depth of the gate by the risk of the asset [judgment].

- A full gate (claims, rights, links, tracking, Arabic proof) fits paid
  media and regulated content. It does not fit an internal draft.
- A light gate (spelling, links, brand) fits routine social posts.
- Do not skip the gate for urgency; urgency does not remove cost.
- Near alternative: the signer checks everything. Why not: a signer
  reviews, the gate checks; split them so each is quicker.
- Trap: checking the asset and not the placement. Check where it runs.
