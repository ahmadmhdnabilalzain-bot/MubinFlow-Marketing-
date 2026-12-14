# Playbook: audit an inherited account

## Trigger

A client arrives with an existing Google, Meta or other ad account.

## Inputs

`access-checklist`, `research-dossier`, `landing-page-build` for the
pages in use, and exports (not a login): campaign, ad group, keyword,
search terms, placements, audience, change history, billing summary;
access through the client's access checklist as read-only if needed.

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
fix list, and which fixes need a person's release.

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
- Not read: auto-applied recommendations, Search partner and Display
  expansion defaults. The pages did not load on 14 Dec 2026; the audit
  reads the account's own setting and records it, quoting no default
  [unverified].

## Choosing

- Repair: fits sound tracking and a structure near the volume rules.
  Rebuild: fits tracking that is wrong or more than half of spend on
  irrelevant terms.
- Outside-in audit: fits a prospect with no access. Inside audit: fits
  a signed client with read-only access and exports.
- A 30-day plan: fits most accounts. Stop-the-waste-only: fits an
  account in a spend emergency, before anything else.
