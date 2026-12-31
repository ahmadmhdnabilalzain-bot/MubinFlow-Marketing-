# Playbook: writing the strategy document

Verified: 2026-12-14 (method file; the Choosing and traps sections added
today are the agency's own judgment, no vendor page governs it).

Produces `marketing-strategy` ([template](../templates/marketing-strategy.md)).

## Trigger

Research, objectives, positioning, channel plan and forecast are done.

## Inputs

Artifacts consumed: `client-brief`, `research-dossier`; `measurement-plan`
v1 only where it is already signed.

`client-brief` and `research-dossier`; all earlier playbook outputs. For a
social-media client the strategy is made after payment and intake,
before any `measurement-plan` exists: state the measures you need and leave the
events to the analyst. `measurement-plan` follows the released strategy.

## Steps

1. **Write the one-page version first.** Six blocks: situation in two
   sentences with the key number; the diagnosis; the guiding policy
   (what we will do, and what we will not); the three to five coherent
   actions; the targets with date; the budget and the first 30 days.
   Done when it fits one page and a busy owner could repeat it.
2. **Test it.** Ask: could a rival sign this page? Does each action
   follow from the diagnosis? Does the policy exclude something? Done
   when all three answers are right; otherwise revise the thinking, not
   the wording.
   The actions and the first 30 days carry both tracks: foundations
   (counting, claims, the path to a result) and growth (audience and
   content that need no access and no unproved claim, started in week
   one). A claim that needs proof waits for its proof; content that
   makes no such claim does not wait.
3. **Add the detail behind the page.** Follow the template order; each
   section starts with its decision, then the evidence. Link numbers to
   the dossier by section. Done when each claim on the page has a
   home.
3b. **Roadmap and not-doing list.** A strategy with a model also
   carries the roadmap: open [the 90-day roadmap](roadmap-90d.md) and
   write it from the strategy's actions. The not-doing list (each line
   with its reason and the date it is reread) sits under Open items.
   **Calendar shift check.** The fasting month starts about eleven days
   earlier each year, so its days fall in different months. Compare
   days per month inside the window this year and last
   (`scripts/window-overlap.mjs`, four dates), then re-weight each
   month's phasing by the change instead of copying last year's
   shape; scale the other months so the year still sums to the
   budget. Done when a changed month shows before and after. Worked
   case: [Nujum Tutoring](../examples/calendar-shift-nujum-tutoring.md).
4. **Show the arithmetic.** Include the funnel and scenarios as a
   table: target, rates, volume, spend, cost per customer. Done when a
   reader can redo it.
5. **Write the risk log and assumptions.** Each assumption has its grade,
   the effect if wrong and the test and date that resolve it. Done
   when the top five risks have owners.
6. **Add the decisions needed.** List what the client must decide or
   provide (approvals, access, budget) with dates. Done when each item
   has an owner.
7. **Edit for the reader.** Short sentences; define every term on
   first use; AED amounts; dates in full; tables only for numbers.
   Done when the owner could read it on a phone.
8. **Route reviews.** The review goes to the Creative Director; the
   channel plan goes to the Performance Lead in the hand-off
   ([team briefing](team-briefing.md));
   then the checklist ([pre-handoff](../checklists/pre-handoff.md)) and
   the Account Manager. Done when comments are answered in the file.

## Choosing

- Owner-run business: a short document, five pages at most, with a
  one-page summary and the decision asked.
- Board or finance reader: lead with the money, range and risk.
- Sceptical client: show the chain from diagnosis to action and what is
  excluded.
- Update to an old document: change log on top; do not rewrite silently.

## More traps

- A document that lists tactics with no diagnosis.
- No decision asked of the reader.

## Decision points

- Client wants a long deck: give the one page and the full document;
  do not pad. Appendices hold the raw research.
- Disagreement with the client's preferred direction: state the
  recommendation, the cost of the alternative and the test; the client
  decides ([escalate](../SKILL.md)).
- Evidence thin: say so in the first paragraph; do not bury it.

## Quality gate

The 30-day plan holds a growth track from week one, or names the claim
and proof behind each audience action held; the targets show a strong
month one, two and three with their basis; the page agrees with the
detail; every number has a source or grade;
there is a clear "will not do" list and a not-doing list in the
roadmap; a Calendar shift check shows each moved month before and
after; the 30-day plan starts Monday.

## Failure modes

- Executive summary written after the fact, drifting from the detail.
- Foundations only, audience work in month three. Detect: no content
  action before day 31 and no claim named as the reason.
- Strategy as a channel list with budgets. Detect: no diagnosis.
- Hedged language everywhere. Fix: state the recommendation, then the
  confidence.
- Jargon unexplained for the owner.

## Effort

One to two days; the one-page version takes the most thought.
