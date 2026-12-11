# Playbook: a high-ticket launch with a long sales lag

Verified: 2026-12-11

## Trigger

Few, large sales (property, schools, executive courses) where the deal
closes weeks after the lead, sales staff are the bottleneck, and claims
are regulated. Example:
[Lagoon Court](../examples/hadiqa-lagoon-court.md).

## 1. The goal is cost per signed sale

Work back from the sale, not forward from the lead (see
[break-even](../frameworks/break-even.md)).

    lead to sale = product of the stages from the last project
    ceiling per lead = allowed cost per sale x lead-to-sale rate
    leads needed = sales wanted / lead-to-sale rate

Worked: 52 signed sale agreements from 6,100 leads = 0.85%. Allowed media
AED 26,000 a sale (1.0% of AED 2.6m). Ceiling per lead 26,000 x 0.0085 =
AED 221. 100 SPAs need 100 / 0.0085 = about 11,700 leads; at AED 205 that
is AED 2.40m, the whole budget. Stages: qualified call 14%, viewing 35%,
reservation 22%, SPA 85%; a qualified lead is worth 0.35 x 0.22 x 0.85 x
26,000 = about AED 1,700. CPL is a diagnostic only; the goal KPI is cost
per signed sale.

## 2. Range, and what is escalated

Low 30% worse, base, high 30% better [judgment]: 70, 100, 130 SPAs. Low
case cost per SPA = 2.4m / 70 = AED 34,300, above the AED 26,000 cap. A
low case that breaches the cap is escalated to the performance lead
before the build, not discovered in week six.

## 3. Mix by phase-1 cost

Average target AED 205 from Meta AED 176 and Search AED 310:
176m + 310(1 - m) = 205, m = 0.78. About 78% of leads from Meta. Film
(YouTube) is a capped reach line with its own measure (reach, view rate,
branded search lift), not judged on SPAs.

## 4. A fast proxy for a long lag

The CRM marks "qualified" about 9 days after the lead. Platforms need a
signal in 1 to 2 days, so optimise to a proxy that arrives fast and
correlates: a form field (buyer, budget band), or the call answered within
48 hours. Deeper outcomes (qualified, viewing, reservation) go back by
Conversions API and the Google Data Manager upload, keyed to the lead ID,
hashed email and phone, as they happen [S8][S34]. Check the proxy against
SPAs every month: if proxy leads do not close at the base rate, change it.

## 5. Broker filter

In phase 1, 38% of form leads were brokers posing as buyers. Add one
required question: "buying for myself or as an agent?". Send agents to the
brokers route, not the sales desk, and train on buyers only. Report cost
per buyer lead. A form change counts as a significant edit on Meta [S4].

## 6. Capacity pacing

14 reps x 14 calls = 196 leads a day. Plan 11,700 over 70 days = 167 a
day. Pace delivery to calls, not to budget: when the CRM backlog passes a
day, cut the daily cap. 22% had no call in 24 hours: send that to sales
ops with a rule (call inside 24 hours, or the lead is re-routed). The agent
never contacts leads or brokers.

## 7. Cap table, dated

Write the monthly cap, the daily cap, and the burst, signed before the
burst. The January AED 1.0m over 31 days is AED 32,258 a day; the 21 to 23
January burst is at most about 25% of the month (AED 250,000, not AED
400,000), inside the monthly cap, prepared for release. Google can spend 2x
the daily budget in a day and Meta 175% [S17][S152]: set the daily caps
so the doubled day still sits inside the burst row.

## 8. Test reserve and Ramadan

10 to 15% of spend is a test reserve; none in the 7 days before launch.
Ramadan (about 8 February): evening schedule, and raise two weeks before,
not on the first day.

## 9. Permit register

One row per permit: number, project, developer, escrow, QR, valid to, owner,
renewal date. A certificate valid to 20 February: diary the renewal before
Ramadan; lines end on 19 February unless the new certificate is on file.
Number, QR, developer, project and escrow on every ad and page [S96]. The
developer's team signs the claims; no campaign runs without the row.

## 10. No false scarcity, no guaranteed return

Refuse "only 40 left" when about 380 are unreleased: scarcity must equal
the released units on the day. Refuse a guaranteed rental yield; a return
is stated as the developer's dated figure with its source, or not at all.
See [claim words](../frameworks/claim-words.md).

## 11. Consent and tracking

A list gathered with no consent field is not uploaded and not messaged.
Build a consented register-interest list instead. The tracking check fails
until the banner stores the choice and consent signals reach the tags; no
conversion line launches before it passes
([tracking check](tracking-check.md)).

## 12. Automation

Performance Max and text automation off for permit and claim copy; fixed
lines only.
