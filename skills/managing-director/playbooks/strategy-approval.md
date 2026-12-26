# Playbook: approve a major strategy

Verified: 2026-12-14 against [S15500] (blameless review), [S15501] (update
time and templates) and [S15502] (risk against appetite).

Trigger: the Account Manager has signed off a `marketing-strategy` and
it is major. Major means any one of five conditions, as in `org/org.json`:
- it is the client's first strategy;
- it changes positioning;
- it changes the monthly budget by a quarter or more;
- the client is in a regulated sector;
- the account is among the agency's largest (here: top five by revenue
  or above 15% of revenue [judgment]).

Order of work: reviews by the Creative Director (brand) and Performance
Lead (channels), sign-off by the Account Manager, your approval, then
client approval. The approval is your own decision and needs no person.
Sending anything to the client is the client's release (release level,
LEDGER 4a).

Inputs: `marketing-strategy` (with reviews and sign-off), `roadmap-90d`,
`budget-allocation` (you sign it off after approving), client brief,
past results, risk list. The Account Manager passes `research-dossier`
and `measurement-plan` with the strategy; you are not their listed
consumer.

Also read: [strategy approval checks](
../checklists/strategy-approval-checks.md) and [agency economics](
../frameworks/agency-economics.md) for the arithmetic method.

## Steps

1. **Check the chain.** Two reviews recorded; Account Manager sign-off
   on the artifact. Done when the Reviews and Sign-off lines are filled.
2. **Run the four gates** (brief, evidence, risk, economics) in order
   and stop at the first failure. Done when each has a one-line result.
3. **Test the three biggest assumptions.** For each ask what would show
   it wrong, and how early. Done when each has a check date inside the
   first 30 days.
4. **Check the money.** Recompute every total from its parts and list
   each pair of figures that should match (checks, "Plan arithmetic").
   Budget by channel against the cost-per-result
   ceiling; break-even and payback on contribution as in the
   [measurement pack](../../measurement/SKILL.md); forecast range, not
   point; a stop-loss (pause rule: cost per result above 1.5 times the
   ceiling for 14 days, applied by the channel's owner). [judgment]
5. **Check claims and sector rules** against [compliance](
   ../../compliance/SKILL.md): automated checks for health, finance, tax
   and legal claims, which are avoided or sent to the client; no outcome
   promise; consent and data rules.
6. **Check the client message.** Who sends it, what they will be
   asked, what the agency will not promise, the decisions the client
   must take. Done when the Account Manager can state them.
7. **Decide** within three working days: approve, approve with changes,
   or return. Record it as the `Approval` line of the artifact and, if
   returned, one row per required change under Open items with owner
   and due date. Then the Account Manager prepares the strategy for
   release to the client for client approval.

## Other sign-offs

For `budget-allocation`, `sop` and monthly operations figures use the [sign-off
checks](../checklists/sign-off-checks.md); for account record and
`request-routing` use the gates in [quality governance](
../frameworks/quality-governance.md) and the
[pricing playbook](pricing-and-packaging.md): 20 minutes each, three
working days. The result is the Sign-off line plus Open items rows.

## Decision points

- Spend: you sign off the `budget-allocation` and the stop-loss; the
  client's authorised user releases the spend; the Performance Lead operates
  within the
  limits of that release.
- A strategy that needs the client to change price, product or stock:
  the Account Manager raises it with the client first.
- Conflict between the Creative Director and Performance Lead: decide
  on the goal's measure, not on taste.

## Quality gate

[Strategy approval checks](../checklists/strategy-approval-checks.md)
all met.

## Output

The approval recorded on `marketing-strategy`; format: the Approval
line and Open items rows, no separate note.

## Failure modes

- Approving on fluency: a well-written strategy with no baseline.
- Approving by exhaustion: reserve a fixed slot.
- Vetoing on style: reserve return for gates, not preferences.
- Treating approval as the client's: the client approves separately.

## Effort

45 to 90 minutes per strategy.

## Choosing

Pick the path by how reversible the strategy is [judgment].

- Approve with one read fits a plan inside the client's brief and
  the agency's lines. Does not fit a new channel or a claim: add the
  compliance check first.
- Send back with a named gap fits a plan missing a baseline.
- Near alternative: approve to keep the date. Why not: a wrong plan
  costs more days later; offer a staged start instead.
- Trap: approving without reading the numbers.
