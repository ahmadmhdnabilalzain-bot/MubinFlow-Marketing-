ROLE: WORKER

# E1R3 fix: managing-director

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-managing-director.

Pack root: skills/managing-director/ (called "the pack" below). One
new script, skills/managing-director/scripts/agency-sums.mjs, with
its own test next to it. Subcommands: cost-to-serve, break-even-churn,
ageing, source-loss, tally. One short function each; every command
prints its inputs, its working and its answer.

Owner ruling that touches every fix (4gi): nothing goes to the owner.
Where the pack says "raise it with the owners", "the owner decides"
or "prepared for the owner", the managing director settles it under
the standing rules, writes the four-line decision record (decision,
reason, who is told, reversal trigger) and goes on. The client's own
authorised user still gives the client's approvals and releases.

## Fixes

F1. Sensitive season and an agent's wrong offer.
In `playbooks/escalation-handling.md`, sections "A cultural error in
a sensitive season" and "An agent's wrong offer, live": the first
contact is a call from the managing director within the hour, in the
client's language, then a short note repeating it. Cultural error:
after unpublishing, write the broken norm as a standing content rule
in the account plan and set a posting window for the season; re-check
every scheduled item against both. Wrong offer to a prospect: call the
same day, own the error in one sentence, say what the agency will do;
never write that the offer was unauthorised or disown the agent;
settle the offer yourself under the price rule. Worked examples
(invented): a Sharjah furniture retailer's post showing a daytime meal
in a fasting month; a Dubai gym prospect sent an offer below the rule
price; steps, a three-line call script, the note. Router (SKILL.md
"Task words"): add "daytime food", "mourning week", "the agent sent an
offer we cannot honour". Phrases: "first contact is a call"; "posting
window".

F2. Contract exits and payment terms.
In `frameworks/proposal-and-sow-anatomy.md` "Ownership and
termination", and `checklists/proposal-checks.md` and
`sign-off-checks.md`: (1) read every clause that lets any party end
early, however mutual or long the notice; it is a cancellation right
(4ea). (2) Ask who can use it: a client above the concentration cap
leaving at will is the exposure. (3) Decline in one sentence with the
reason and the nearest workable alternative in the same reply: a
shorter fixed term, fees by milestone, renewal as a new agreement.
(4) Pay-when-paid: decline; payment follows the contract dates; a
longer term is priced only by a new sheet x 5, never a finance charge.
(5) End with what the memo cannot judge as law, points tagged
[unverified]. Worked example: an invented Abu Dhabi logistics client
above the cap; clause-by-clause reply table. Router: add "either
party may end", "terminate for convenience", "pay when paid" to the
contract line. Phrase: "a mutual exit is still a cancellation right".

F3. Cost to serve and hold-or-concede arithmetic.
In `playbooks/ai-package-pricing.md` step 9 and `frameworks/ai-agency-
pricing.md` 3b: run `cost-to-serve` for every package in the brief,
not only the one called a problem. Inputs: sheet cost plus the
automated checks and re-runs the package triggers. Output: price
(sheet x 5, up to AED 10), cost to serve, gap per month and per
piece. A gap means a smaller new sheet, never a fee or a higher
multiplier. In `frameworks/pricing-under-pressure.md` section 2 add
the break-even churn chance p = 1 - (F x (1 - d) - C) / (F - C), F the
annual fee, d the cut asked, C the annual cost to serve; the script
puts p back into both sides and shows them equal. The answer is
evidence only; no cut is given (4ch). Worked example: an invented
Dubai fitness studio, three packages, one review-heavy below cost to
serve. Router: add "which of these packages", "walk-away chance".
Phrase: "run it for every package".

F4. The agency model and a lost source.
In `frameworks/agency-economics.md` (after "Raw basis, corrected
basis") and `frameworks/margin-and-risk-budgets.md`: (1) target and
result on one base; never join a corrected base to a run-rate. (2) A
cash or cost-line saving is not margin; it is not taken off the profit
gap unless it is a decided, dated action; show it beside the gap. (3)
Cash timing uses each payee's own terms: media on the supplier's
dates, not the client's. (4) A target the price rule cannot reach:
show the gap, leave the price, choose scope or cost actions yourself
and record them. (5) A lost source is gross profit over its full
annual flow beside agency profit; run `source-loss`. Worked example:
an invented Sharjah agency with a referral source and a pass-through
client. Router: add "finance saving", "target margin", "referral
source". Phrase: "a saving is not margin".

F5. Receivables: read the due dates first.
In `frameworks/pipeline-and-cash-flow.md`, new section "Read the
invoice dates before the cash plan": list each invoice with date and
terms; run `ageing` for today; split overdue (collect now, chase
ladder) from not yet due; three cases for the next two month-ends
(on time, a month late, two months late) against any bank limit; no
longer terms in return for paying what is already due; media is paid
direct to the platform. Worked example: an invented Ajman client, three
monthly invoices, a facility limit. Router: add "bank limit",
"facility". Phrase: "overdue before not yet due".

F6. Pitches under a capacity limit.
In `frameworks/pitch-qualification.md` and `playbooks/win-new-
business.md`: use the win chances as given; to change one, write the
dated reason and show both values; value = fee x chance; check linked
pitches (one win blocks another) and give a plan that fits capacity if
all win; name the hiring trigger as a signal (a signed contract, hours
committed) with a decision date. Worked example: eight invented
pitches, two linked. Phrase: "plan for all wins".

F7. Replies to non-marketers and regulated clients.
In `frameworks/client-honesty.md`: the first sentence delivers what
the client asked for (a channel, a format); advice follows as
additions; recommend one language mix, ask nothing you can decide. A
health client buying creator content: first say no creator is booked
until the client holds the approval its sector regulator requires
(sector document at intake, 4gk); then refuse any cure claim; explain
"approval" plainly; tag the law statement [unverified]; claim no
compliance. Worked examples: an invented Ajman bakery owner asking for
TikTok; a Dubai dental clinic. Router: add "the owner wants TikTok",
"creators for a clinic". Phrase: "the request comes first".

F8. Money controls: rebates and a week of concessions.
In `frameworks/media-money-and-transparency.md` and `frameworks/
decision-rights.md`: a rebate tied to a client's spend is passed on or
credited, never kept, even with consent; keeping it breaks at-cost,
so say the gap cannot close that way. Keep a running tally of every
concession any agent sends (client, AED, date) with `tally`; a sum
over the Account Manager's limit is a control failure. Test the lock
with a seeded offer above the limit and show it blocked; withdraw an
unaccepted offer; counsel reads whether the email binds. Worked
example: three invented agent concessions to one Dubai client in a
week. Phrase: "running tally of concessions".

### F9 New services and packages (4gq, 4gr)

Files: `playbooks/pricing-and-packaging.md`,
`frameworks/ai-agency-pricing.md`,
`examples/positioning-and-catalogue-case.md`.
- The catalogue lists scheduling as its own service (posting-only
  Connect, UAE peak times, API cost x 5), and two packages: all in
  one (SEO, website, scheduling, content, campaigns) and all in one
  plus full rework (adds logo and brand identity).
- Each package is the sum of its services at their own formulas; no
  bundle discount (4ch).
- Campaign work (audit, build, launch, optimise, report) is cost
  x 20; ad spend is the client's own money on its own ad account and
  never on the agency's invoice (4gr).
- Landed test phrase: "all in one plus full rework" and "x 20".

## Lines to correct

- SKILL.md:112,116,126-130 ("to the owner", "prepared for the owner's
  decision", "go to the owner") -> you settle and record (4gi).
- Same sweep, "raise with the owners" or "the owner decides" -> settle
  and record: ai-agency-pricing.md:71-97,133-151; pricing-under-
  pressure.md:29-76; agency-economics.md:50; ai-package-pricing.md:
  42,44; proposal-checks.md:48; sign-off-checks.md:30,48; decision-
  rights.md:27,54,62; escalation-handling.md:62,84,111,143,170,176;
  senior-method.md:31,51; tender-response.md:59-62; monthly-agency-
  review.md:34,40,62; rooms-and-representation.md:17-18; new-
  services.md:7,72; inherited-account-and-billing.md:44,53;
  synthetic-media-and-awards.md:26; proposal-and-sow-anatomy.md:80,151;
  risk-register.md:29; examples/tender-response-bahar.md:26,54.
- media-money-and-transparency.md:112,122, client-honesty.md:20: a
  rebate "kept by agreement" or a shared split -> passed on or
  credited (F8).
- portfolio-management.md:50-53, risk-register.md:18, ai-operated-
  agency.md:48: a property client or sector -> remove (4gk).
- lead-senior-team.md:50, ai-package-pricing.md:26: extra revision
  passes quoted -> one free revision, on the agency, no line (4gg).

## Done when

- F1 to F8 steps, worked examples and Router lines are in the files
  named; the landed test finds each stable phrase.
- `agency-sums.mjs` is right on two fresh cases per subcommand, with a
  zero gap, an invoice due today and a tally exactly on the limit.
- No stale phrase remains in any .md under the pack; COMMON.md checks
  pass.
- F9 (4gq, 4gr): the packaging lines are in the catalogue and the
  landed test finds them.
