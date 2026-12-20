# Playbook: scope, estimate and prioritise a web project

> Parked (LEDGER 4qq, 4qs, 4qy): pricing is parked. Any price below is
> held data, never quoted to a client; the amount is set later by the
> owner, paid in full in advance with no deposit, and nobody sets or
> adjusts a price by hand.

Decision rule: estimate in hours as a range, show the base and each
overhead. Price is the fixed AED 2,000 (4ho), else the owner's fixed price, no
discount; hours are only a delivery plan.

Map: sizing from "A sizing scale"; overheads and contingency from step
5 and "Contingency base and price against cost"; a fixed launch date
from "A flagship build calendar"; changes from "Change requests".

**Fixed price and full scope (LEDGER 4ho)**: a website sells at AED 2,000,
with no VAT charged, never cost times a number. The estimate lists, in both
languages: every page written well, terms and privacy pages (the client's
adviser reads them; no claim of compliance), two client revision rounds,
configuration (DNS, redirects, caching and proxy on
Cloudflare), security (headers, forms, bot protection), protected logins if
any, phone testing, launch checks and hand-over. **We never host (4qt)**: a
client with no host gets the finished site as a zip with plain EN/AR
instructions, and the order is delivered and closed; once the client has a host,
we help link it up. Our own client record keeps the history and raises the
follow-up (for example "no host yet"). The domain and the host are the client's
cost. Ask which the client has at the scope step and record the answer.

Verified: 2026-12-13

**Trigger**: a client asks for a site, a redesign, a new section or a
store; a change request arrives; a deadline is set before scope.
**Inputs**: the brief, the `assessment-website`, platform and plan,
the client's goals and budget, the agency's rate and capacity (ask the
operations-manager; the agent invents no figures).
**Output**: scope in three bands (MVP, next, later), an estimate with
a range and assumptions, risks, and the acceptance list.

The agent estimates effort and gives a range. Price is the cost
the owner's fixed price, with no discount (4ml); hours are only a delivery plan.
Contracts and deadlines are the operations-manager's and the owner's.
[judgment]

## Steps

1. **Define the outcome** and one number the project moves (bookings a
   month, cost per lead). Done when it is on page one.
2. **List deliverables, not wishes.** Pages and templates, components,
   languages, integrations, content, tracking, QA. Done when each
   item has an owner and a done-when.
3. **Split by priority.** MVP: needed to meet the goal and the law
   (consent, accessible, bilingual, tracked). Next: improves
   conversion. Later: nice to have. Use must-have, should-have,
   could-have and a "not now" list. [judgment]
4. **Size each item** by the scale below, in hours, as a range.
5. **Add the overheads:** meetings and reviews 15 to 20%, QA and
   fixes 20 to 25%, project management 10 to 15%, contingency 15 to
   25% (the higher end when access, content or approvals are
   uncertain). [judgment] Each percentage is of the sized build
   hours; see "Contingency base and price against cost" below.
6. **State assumptions** (access ready, copy final, two rounds on clear
   feedback, no new integrations) and what a change costs.
7. **Find the bottlenecks** (below) and the date by which each must be
   cleared.
8. **Present three options** if the budget is tight (A: landing page;
   B: five-page site; C: full site) with what each leaves out.

## A sizing scale, in hours, a senior starts from

All are starting ranges to adjust with the team's own history.
[judgment]

- Landing page from approved spec and copy, one language: 16 to 32.
- Second language, Arabic RTL, with its own QA: add 40 to 60%.
- Content template plus 10 CMS items: 12 to 24.
- Design-system starter (tokens, 12 components): 24 to 40.
- Form to CRM and WhatsApp with spam controls: 6 to 12.
- Tracking plan with consent and server events: 12 to 30.
- Online shop setup (catalogue under 50 items, payments, shipping):
  60 to 120; each integration 8 to 20.
- Accessibility remediation of a 5-page site: 16 to 40.
- Migration with redirects (under 100 URLs): 20 to 40.
Record actual hours against each at closing; adjust the scale yearly.

## A flagship build calendar with a gate day

Use when a launch date is fixed and the page carries a heavy scene.
Method: count working days back from launch, put one gate day where
the scene must pass its phone budget or fall back, and keep the last
five working days for QA and release. [judgment]

1. Count working days (Monday to Friday, less client holidays) from
   the start to launch. Write the number and the day names.
2. Place the gate at least 5 working days before launch.
3. Before the gate: materials triage, beat table, tokens, both
   languages' copy, the page without the scene, the island.
4. At the gate, measure on a mid phone and a throttled profile. Pass:
   the scene's budget holds. Fail: the poster and loop ship, the scene
   goes to a later release, and the client is told that day.
5. After the gate: QA, access, tracking and consent, content freeze,
   rollback owner, release.

Invented example: a watch house, launch on day 24 counted from a
Monday, so working days are days 1 to 5, 8 to 12, 15 to 19 and 22 to
24: 18 working days.

| Working days | Work |
|---|---|
| 1 to 2 | triage of clips, model and textures; defect notes |
| 3 to 5 | beat table, tokens, copy in both languages |
| 6 to 10 | page without the scene; Arabic RTL |
| 11 to 12 | the island, lazy, with its fallbacks |
| 13 (day 17) | gate: pass, or ship poster and loop |
| 14 to 16 | QA at eight widths, accessibility, tracking, consent |
| 17 | content freeze; rollback owner named |
| 18 (day 24) | release |

Check: 13 + 5 = 18; the gate leaves 5 working days. If the brief
cannot fit, cut the scene first, never the QA.

## Contingency base and price against cost

Contingency covers uncertainty inside the stated scope; new scope is a
change request. [judgment]

1. **Base.** Apply every overhead percentage to the sized build hours
   (the sum of step 4), not to each other. Write the base in the
   estimate. Done when the sheet shows base, four overheads, total.
2. **Where it applies.** Sized items you can describe (a template, a
   form) carry little contingency; unknowns (content not yet written,
   an integration with no sandbox, regulator wording) carry it. Hold
   the hours as a reserve line, not spread through items.
3. **Total hours** = base plus overheads. Low case uses the low end of
   each range, high case the high end.
4. **Price is the owner's fixed price; hours are only a delivery plan.** The
   price is the owner's fixed price in AED, with no
   discount (4ch); two rounds, then a new order (4qr). Hours
   size the delivery plan and the contingency reserve; they are never
   multiplied by a rate or a margin to make a price. If a brief gives
   hours or people costs, quote the owner's fixed price, name the gap, raise it
   with the operations-manager.

Invented worked case: base 120 hours. Low case: meetings 18, QA 24,
management 12, contingency 18, so 72 more and 192 hours in all. High
case: 24, 30, 18, 30, so 102 more and 222 in all. These are the
delivery plan: 192 to 222 hours. The price is the owner's fixed price for
the stated scope, whatever the hours; if the sheet says AED 4,000 the
price is AED 20,000 (invented). The hours do not change it.

## The usual bottlenecks

- Client content and approvals (the first cause of delay).
- Access to domain, hosting, tag manager, CRM.
- Regulator approvals for healthcare and finance claims.
- Arabic copy and review.
- Third-party integrations and payment onboarding.
- Fonts, licences and image rights.
- Platform plan limits discovered late.

Mitigation: collect access and content on day one; start the long
approval first; set a content freeze date.

## Prioritise features (MVP vs later)

Score each item 1 to 5 for impact on the goal, confidence and effort
(impact times confidence, divided by effort); keep must-haves above
the scores. [judgment]

## Change requests

Write each as: request, effect on time and cost, effect on the launch
date, decision needed. Never absorb a change silently; the
operations-manager signs any new price or date.

## How this agent gets the result

- It can read the live site (`site_look`, `site_survey`) to count
  pages and templates, and use the assessment findings.
- It cannot check capacity or rates; ask the operations-manager.

## Choosing

- **Range estimate with assumptions**: every first quote; hours as a
  range with the base and each overhead shown. Never a single number.
- **Flagship calendar with a gate day**: a fixed launch date or a
  3D or motion-heavy build, where one failed phone test moves the
  whole plan. Not worth the overhead on a five-section page.
- **MVP, next, later bands**: any scope above a landing page; cut to
  the smallest page that does the one job first.
- **Change request as a priced add-on** versus **absorbed**: absorb only
  what sits inside the signed acceptance list and costs under the
  contingency line; price the rest and ask the operations-manager.
- Decide by how fixed the date and the acceptance list are: both fixed
  means gate day and contingency; both loose means ranges and bands.
  [judgment]

## Failure modes

- A single number with no range or assumptions.
- Scope that omits Arabic, QA or tracking.
- Estimating from the design picture, not the content.
- Launch date promised before content and approvals.

## Worked example: Rimal Roastery

Goal: from direct orders to subscriptions. Option A (Shopify theme
tune, subscription app vetted, tracking, 40 to 60 hours); Option B
(A plus Arabic store, 70 to 100); Option C (B plus a custom product
configurator, 120 to 170). Assumptions: logins and photography ready,
two rounds. Bottleneck: Arabic copy. Recommendation: B; the
configurator goes to "later" until the subscription app shows 30 days
of conversion data.
