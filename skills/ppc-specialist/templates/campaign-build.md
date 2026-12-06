# Template: campaign-build

Artifact id `campaign-build`. Producer: PPC Specialist. Sign-off:
performance lead. Inputs: the signed `paid-media-plan`,
`copy-deliverable`, `design-deliverable`, `keyword-map`. One build
sheet per platform. A person must be able to upload it without asking
a question.

## 1. Header

- Client, platform, account name, plan version, build date, author,
  status (draft, ready, launched).

## 2. Account settings

- Currency (AED), time zone, tracking template and UTM rules, auto-tag,
  attribution settings, conversion actions in use with primary flags.

## 3. Campaign table

One block per campaign:

- Name (naming convention), objective, status at upload (paused).
- Bid strategy and target; daily budget; start and end dates.
- Locations and location option; languages; schedule; devices.
- Network and placement settings; inventory type.

## 4. Ad group or ad set table

- Name, audience or keyword theme, bid or cost control, placements,
  optimisation event, attribution window.

## 5. Targeting detail

- Keywords with match type; negatives with level; audiences with size
  and window; exclusions. Every item has a source (keyword map row,
  audience brief line).

## 6. Ads

- One row per ad: final URL with UTM, headlines, descriptions or
  primary text with character counts, assets (links to
  `design-deliverable` ids), pins, call-to-action, language.
- Copy linked to the `copy-deliverable` id and approver.

## 7. Extensions and assets

- Sitelinks, callouts, call, location, price, lead form, structured
  snippets; each with text and URL.

## 8. Tracking verification

- Result of the [tracking check](../playbooks/tracking-check.md):
  tag, event, test date, tester, evidence.

## 9. Policy review

- Sector category, restricted terms checked, approvals attached
  (permit or licence numbers where the sector needs them).

## 10. Launch conditions

- Go-live date and time, guardrails, who unpauses, first checks at
  hours 4, 24, 72 ([launch](../playbooks/launch-72h.md)).
