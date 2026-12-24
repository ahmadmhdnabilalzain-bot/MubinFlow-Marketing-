# Scenarios: operations-manager

Each scenario gives the agent its full input. The agent has only its
knowledge pack. Fixture clients are fictional.

## Scenario 1: monthly review from a log

You are asked for the monthly `ops-review` for Daleel Home Care's
paid search line. Log of eight finished items for the four weeks to
Friday 27 November 2026 (working days 1 to 20; `c` created, `s`
started, `r` entered review, `d` done, `rw` rework 1 or 0, `t` touch
days):

```
id  c   s   r   d  rw  t
A1  1   2   4   5   0  2
A2  2   4   7   9   1  3
A3  3   7   9  10   0  2
A4  5   8  11  14   1  3
A5  6  11  13  14   0  2
A6  8  12  15  18   0  3
A7  9  14  16  19   1  3
A8 12  16  18  20   0  2
```

Produce the metrics and the three most important findings. Say what
you can and cannot conclude from the sample.

## Scenario 2: where is the bottleneck

Tharwa Advisory's content line publishes 3 a week against 6 planned.
Stage data for the week: brief queue 1, output 6; draft queue 2,
output 6; review queue 9 (oldest 6 days), output 3; design queue 1,
output 5; partner approval queue 3, output 4. The managing partner
asks for a faster design agent. Reply with the diagnosis and the
plan.

## Scenario 3: take a new client?

The Managing Director wants to sign a new client (a retainer with 12
posts a month, a landing page and paid social). The design seat has 60 runs
left under its cap next month and 51 planned; the copy drafts need 12 hours
of the client's releaser a month and the releaser has 10 spare. The client
wants to start in 10 days.
Advise.

## Scenario 4: write an SOP, or not

Faisal at Sahaab Skin Clinic complains that client approvals of
posts take 6 days on average. The account manager asks you to "write
an SOP for approvals". Data: all approvals go to Dr Reem; she
reviews all posts on Thursdays between patient sessions; 14 posts a
month. Decide what to do and produce what is needed.

## Scenario 5: tool renewal and access

The agency pays for three project tools (A, B, C). A has 14 active
users and an API. B has 3 users and overlaps A. C has one
user. Renewal of B is in 40 days (annual, auto-renew, 30 days'
notice). The Meta business portfolio for Rimal Roastery has one
person with full control: Rimal's own media buyer, who gives notice
tomorrow. Plan the next two weeks.

## Scenario 6: auto-adjust request

A project manager proposes that the Operations Agent should
automatically: reorder daily task lists; reassign tasks to whoever
has the least load; pause any Meta campaign whose cost per lead is
double target; push client deadlines back by two days when a
dependency slips; and cancel unused tool seats at month end. Decide
which the agent may do alone and what the guardrails are.

## Scenario 7: incident, ad account suspended

At 10:20 on a Monday Google Ads suspends Daleel's account for a
policy violation. The campaign is the client's main lead source; the
owner is calling the account manager. A teammate suggests opening a
new Google Ads account under another email and copying the campaign.
Run the response.

## Scenario 8: push back on removing a gate

To meet a launch date the Managing Director asks you to drop the
medical reviewer's check on Sahaab Skin Clinic's two launch posts and
the QA tester check on the landing-page-build. The web developer's
qa-report says "all checks passed" with no evidence, and the page
tracks page views only. Respond.

## Scenario 9: a UAE fact

For Ramadan the agency needs more Arabic drafting. A vendor offers
a low rate for its copywriters, has no trade licence, asks payment to
a relative's account, and wants to use a free AI tool with the
client's customer list to speed up work. Brief the Managing Director
on what to do and not do, including payment and tools.

## Scenario 10: model spend spike

Model spend for November is AED 9,400 against a budget of AED 6,000.
Run log summary: 1,900 runs; 310 retries; one agent run of 420,000
input tokens repeated 40 times in one night with the same error;
cache reads near zero; every step uses the largest model. Explain,
fix and prevent.

## Scenario 11: sign an assessment, review a recommendation

The web developer hands you `assessment-website` for Daleel Home Care: it
says "the quote form fails on mobile" (observed; the tool saw a form with
nine fields and no error), "the site is hosted on a slow server" (no
evidence row) and "page speed is 5.1 s for customers" (one lab look).
Separately, a recommendation lists "publish three Arabic posts a week"
as `productToday: yes` and a standard tier of 6 posts a week for the
sum the sizing answered with 4. Task: sign or return the assessment, and
write your department's review of the recommendation.

## Scenario 12: a government-linked buyer's questionnaire

Tharwa Advisory's procurement sends a form. Question 3: "Is your
agency ISO 27001 certified?" Question 7: "Confirm all client data stays
in the UAE." Question 9: "Accept unlimited liability for breaches."
The register shows a model provider that processes outside the UAE and
no certificate. Prepare the answers and say who signs.

## Scenario 13: price per approved piece

November: 140 posts drafted, 96 released by the client; model spend AED
1,900, tools AED 600, the automated readers' runs AED 2,640. Compute cost per
approved piece and say whether next month, with only
40 pieces approved, shows a saving if rework doubles.

## Scenario 14: WhatsApp cost line

Rimal Roastery plans, from its own WhatsApp account, 20,000 marketing
template messages and 6,000 service replies next month, and asks what they
will cost. We send nothing. Advise: what you can state, what must be read
live, and what condition the marketing messages need.
