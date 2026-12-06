# Campaign build (`campaign-build`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `ppc-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `paid-media-plan` v<n>, `copy-deliverable` v<n>,
  `design-deliverable` v<n>, `keyword-map` v<n>
- Reviews: `marketing-analyst`: agree | change | object, <date>
- Sign-off: `performance-lead`, <date>
- Release: <who>, <date>, level <n> | standing release <name>

One build sheet per platform. A person must be able to upload it
without asking a question.

## 1. Account settings

- Currency (AED), time zone, tracking template and UTM rules, auto-tag,
  attribution settings, conversion actions in use with primary flags.

## 2. Campaign table

One block per campaign:

- Name (naming convention), objective, status at upload (paused).
- Bid strategy and target; daily budget; start and end dates.
- Locations and location option; languages; schedule; devices.
- Network and placement settings; inventory type.

## 3. Ad group or ad set table

- Name, audience or keyword theme, bid or cost control, placements,
  optimisation event, attribution window.

## 4. Targeting detail

- Keywords with match type; negatives with level; audiences with size
  and window; exclusions. Every item has a source (keyword map row,
  audience brief line).

## 5. Ads

- One row per ad: final URL with UTM, headlines, descriptions or
  primary text with character counts, assets (links to
  `design-deliverable` ids), pins, call-to-action, language.
- Copy linked to the `copy-deliverable` id and its sign-off.

## 6. Extensions and assets

- Sitelinks, callouts, call, location, price, lead form, structured
  snippets; each with text and URL.

## 7. Tracking verification

- Result of the [tracking check](../playbooks/tracking-check.md):
  tag, event, test date, tester, evidence.

## 8. Policy review

- Sector category, restricted terms checked, approvals attached
  (permit or licence numbers where the sector needs them).

## 9. Launch conditions

- Go-live date and time, guardrails, who unpauses after release, first
  checks at hours 4, 24, 72 ([launch](../playbooks/launch-72h.md)).

## Open items

| Item | Owner | Due |
| --- | --- | --- |
| Policy risks, missing approvals, tracking gaps | | |

## Hand-off

| To | What they do next | By |
| --- | --- | --- |
| `performance-lead` | Sign off the build; prepare it for release | <date> |
| `marketing-analyst` | Check tracking evidence in section 7 | <date> |
