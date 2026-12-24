# Playbook: audit an inherited account

## Trigger

A client arrives with an existing Google, Meta or other ad account.

## Inputs

`access-checklist`, `research-dossier`, `landing-page-build` for the
pages in use, and, read through the client's Connect button: campaign, ad group,
keyword, search terms, placements, audience, change history, billing summary;
never a login or an invite; screenshots for what Connect does not give.

## Steps

1. Money map: spend by campaign for 90 days, results, cost per result.
   Done when you can say where the top 80% of spend went.
2. Tracking: what counts as a conversion; are calls and chats counted;
   duplicates; consent; offline import
   ([signals](../frameworks/conversion-signals.md)).
3. Structure: volume test per campaign
   ([structure](../frameworks/structure.md)).
4. Search: match types, negatives, search terms report; share of spend
   on irrelevant terms.
5. Meta: events, match quality, audience overlap, learning limited
   ad sets.
6. Settings: location option, language, networks (partner networks and
   Display expansion), auto-apply recommendations, ad rotation,
   schedule, device.
7. Creative: ad strength, ad count per group, expired offers, pending
   or limited ads.
8. Policy and billing: disapprovals, suspensions history, payment
   method, who owns the account [S53].
9. Score each area red, amber or green; list the fixes with expected
   saving or gain in AED.
10. Plan: stop the waste in week 1, fix tracking in week 2, rebuild in
    weeks 3 to 4 only what needs it.

## Decision points

- Rebuild or repair: repair when tracking is sound and structure is
  near the volume rules; rebuild when more than half of spend is on
  irrelevant terms or tracking is wrong [judgment].
- Keep history: do not delete campaigns; pause them, because history
  informs automated bidding.
- The Daleel pattern (one campaign, broad keywords, no negatives, calls
  untracked) is a rebuild of tracking first, then structure.

## Quality gate

An audit note with a red-amber-green table, AED figures, a 30-day
fix list, and which fixes need the client's approval.

## Output

Audit note (text) feeding the `paid-media-plan`.

## Failure modes

- Judging by platform-reported ROAS without checking tracking.
- Pausing everything on day one and losing learning and leads.
- Writing weaknesses of the previous agency into public files.

## Spend guardrail

No budget change in the audit period except stopping clear waste
(irrelevant terms, broken URLs) at the client's release level.

## Effort

Half a day to a day.

## Read on the vendor page, 2026-12-14

- Location option: Google's default is "Presence or interest", which
  also reaches people who show interest in the place through searches
  or recent visits; "Presence" limits to people in or regularly in the
  area. For a UAE service that works only at the address (a clinic, a
  mover's coverage) switch to Presence; for a destination or property
  sale keep the default [S16916][judgment].
- Meta: an ad set leaves the learning phase after about 50 results in
  the week following its last significant edit. The column to add is
  "Last significant edit". Shops ads need 17 website and 5 Meta
  purchases. "Learning limited" means too few results for exit; the
  fix is fewer ad sets or a bigger budget, never more edits [S2].
- Edits during learning reset it and raise cost per result; an audit
  makes no edit to a learning ad set except stopping clear waste [S2].
- Auto-apply recommendations: account level, opt-in. Read the
  History tab and Change history; items that add broad match keywords,
  Search partners, Display expansion or bidding targets change reach
  without the client's approval, so untick them
  ([guardrails](../frameworks/guardrails.md), rule 8) [S18804]. Settings are
  read once in [tools](../tools.md).
- Search partners: included by default in a new Search campaign;
  clicks there may not be highly targeted and do not touch Quality
  Score [S18805]. Read the placement report (Content suitability): it
  lists a site once it has 5 impressions or a click or conversion
  [S18806]. Record on, off and the result per campaign.
- Display Expansion: Google's own page says Search campaigns with it
  move to channel prioritization in February 2027, with priority tiers
  from October 2026; an audit dated in that window records which
  model applies and the Display share of spend [S18807].
- Ad rotation: Smart Bidding uses Optimize whatever is set; a campaign
  on "Do not optimize" with Smart Bidding is a stale setting [S18808].

## Choosing

- Repair: fits sound tracking and a structure near the volume rules.
  Rebuild: fits tracking that is wrong or more than half of spend on
  irrelevant terms.
- Auto-apply: off on every account ([guardrails](../frameworks/guardrails.md),
  rule 8).
- Partners off: fits thin volume. Partners kept: fits an account whose
  placement report shows converting sites.
- Outside-in audit: fits a prospect with no access. Before signing,
  read only. Inside audit: fits a signed client, with full access
  through Connect, never an invite or a password.
- A 30-day plan: fits most accounts. Stop-the-waste-only: fits an
  account in a spend emergency, before anything else.
