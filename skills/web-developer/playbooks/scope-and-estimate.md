# Playbook: scope, estimate and prioritise a web project

Verified: 2026-12-10

**Trigger**: a client asks for a site, a redesign, a new section or a
store; a change request arrives; a deadline is set before scope.
**Inputs**: the brief, the `assessment-website`, platform and plan,
the client's goals and budget, the agency's rate and capacity (ask the
operations-manager; the agent invents no figures).
**Output**: scope in three bands (MVP, next, later), an estimate with
a range and assumptions, risks, and the acceptance list.

The agent estimates effort and gives a range. Price, discounts,
contracts and deadlines are the operations-manager's and the owner's.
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
   uncertain). [judgment]
6. **State assumptions** (access ready, copy final, two review rounds,
   no new integrations) and what a change costs.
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

## The usual bottlenecks

- Client content and approvals (the first cause of delay).
- Access to domain, hosting, tag manager, CRM.
- Regulator approvals for healthcare, finance and real estate claims.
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
two review rounds. Bottleneck: Arabic copy. Recommendation: B; the
configurator goes to "later" until the subscription app shows 30 days
of conversion data.
