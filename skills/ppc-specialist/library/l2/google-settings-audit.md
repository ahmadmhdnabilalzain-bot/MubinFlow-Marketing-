# Playbook: Google Ads settings audit and rebuild brief

Trigger: a Google account is inherited, a campaign underperforms with
no clear cause, a build is about to launch, or a client asks "are the
settings right?". Output goes to the performance lead and, for a
client, as the hand-in below. The wasted-spend side is in [search term
review](../../playbooks/search-term-waste-review.md); a whole-account
read is in [audit](../../playbooks/audit.md).

Map: inputs from "Inputs"; steps from "Steps"; the gate from "Quality
gate"; the hand-in from "Hand-in".

## Inputs

Read access to the account, the plan or brief (goal, emirates, languages,
budget, lead hours), the list of conversions the client truly values,
and for retail the Merchant Center account. References used:
[campaign settings](google-account-campaign-settings.md),
[assets](google-assets-reference.md), [RSA and ad
strength](rsa-assets-and-ad-strength.md), [local, call and lead
assets](local-call-lead-assets.md), [Merchant Center
feed](merchant-center-feed.md), [offline
import](offline-conversion-import.md).

## Steps

1. Write the goal and the value of one result (a lead, a sale, a call).
   Done when the figure is in AED and agreed.
2. Conversions: list every action, its status, primary or secondary
   and the last upload. Done when each primary action is one the client
   would pay for.
3. Campaign settings in the order of the settings file: location option,
   language, networks, devices, schedule against staffed hours. Networks
   include partners and Display Expansion: record on or off and, for an
   audit dated October 2026 to February 2027, which model applies
   ([tools](../../tools.md) [S18807]). Done when each has a reason in
   the sheet.
4. Exclusions: account placements, content exclusions, negatives lists
   ([match and negatives](../../frameworks/match-negatives.md)).
5. Assets: count by type and level; sitelinks at least 4 (6 for the
   big groups) [S9105]; images at least 3 [S9107]; promotions with
   dates; call and location assets verified.
6. RSAs: two per group, 15 headlines and 4 descriptions, pins listed
   with a reason, strength Good or better [S9102].
7. Feed (retail): diagnostics clear for top sellers; VAT included;
   one primary source [S9124].
8. Lead signal: click ID stored, imports daily, time zone correct
   [S9121].
9. Score: red (stops spend or reporting), amber, green; fix reds first.
10. Write the hand-in; change one thing a week and log it.

## Quality gate

- Every red item has an owner and a date.
- Nothing was changed in the live account without the log line.
- No figure is quoted from a source older than the day without a
  check; Google's help pages change.
- Arabic and English each checked in preview.
- No compliance claim; sector rules go to [regulated ads
  routing](../../frameworks/regulated-ads-routing.md).

## Hand-in

One page: goal and value; red, amber, green table with setting, found,
should be, effect on cost; the week-by-week change order; what needs the
client (access, landing page, feed fix); and the next review date.

## Choosing

- Full settings audit: fits an inherited account or a launch; does
  not fit a campaign with one clear fault (use the
  [tracking check](../../playbooks/tracking-check.md)).
- Light audit (conversions, location, language): fits a monthly
  review of a stable account.
- Rebuild brief: fits an account whose structure fights its goal
  ([structure](../../frameworks/structure.md)); does not fit one that
  only needs assets.
- Rescue and hand-over: see [audit](../../playbooks/audit.md).

Failure modes: fixing assets while conversions are wrong; changing
five things in one week; copying an English setting to an Arabic
campaign; an audit with no dates.
