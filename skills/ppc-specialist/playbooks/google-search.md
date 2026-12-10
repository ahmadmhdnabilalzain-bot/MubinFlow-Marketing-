# Playbook: build Google Search

## Trigger

The plan includes Search, or a Search campaign needs rebuilding.

## Inputs

`paid-media-plan`, `keyword-map`, `copy-deliverable`,
`research-dossier`, `landing-page-build` and `qa-report` (pages must
be live and checked), tracking status.

## Steps

1. Start from the `keyword-map`: pick commercial-intent clusters. Done
   when each cluster has a landing page that matches it
   ([message match](../frameworks/message-match.md)).
2. Create campaigns by language and location, brand separate
   ([structure](../frameworks/structure.md)). Set location option to
   presence or interest by default; use presence only when the service
   area is strict (a home-visit service) [S48].
3. Choose match types ([match types](../frameworks/match-negatives.md)).
   Done when each ad group has phrase and exact terms and a negative
   list is attached.
4. Write responsive search ads: up to 15 headlines of 30 characters and
   4 descriptions of 90, two paths of 15 [S26]. Use at least two
   ads per ad group, each with different angles; at most three
   enabled [S26][S24]. Pin only legal lines.
5. Arabic ads: write natively, not translated; the same limits apply
   to Arabic characters, double-width characters count 2 [S26].
   Check right-to-left rendering in the preview. Keep Arabic and English
   ads in separate ad groups with pages in the same language [S120].
6. Add assets: sitelinks, callouts, call, location, price, lead form.
   Done when each links to a real page that works.
7. Choose bidding ([bidding](../frameworks/bidding.md)): with no
   history, Maximise conversions without a target, daily budget at
   least 10 times expected CPA [judgment].
8. Set the schedule: all hours for lead forms; for calls, only hours
   when someone answers (call extension and call-only ads obey the
   schedule). Done when dispatcher hours are in the build.
9. Upload paused; run the [tracking check](tracking-check.md) and the
   [pre-launch checklist](../checklists/pre-launch.md).

## Decision points

- Daily budget under AED 60 per campaign: use one campaign with two ad
  groups, not three campaigns [judgment].
- Broad match: only after the volume in
  [bidding](../frameworks/bidding.md) and a test.
- Dynamic search ads: do not create new ones; Google ends their creation
  from September 2026 and upgrades existing ones to AI Max, fully from
  February 2027 [S115]. Use [AI Max](ai-max-and-search-automation.md).
- Hotel campaigns move to Search campaigns for travel from Q4 2026
  (Google Hotel Center Help 9238461); see industry-playbooks
  lead-platforms-travel-jobs-clinics.md.
- Language: the campaign language setting is gone from late September
  2026; ads and pages in the same language decide matching [S120].

## Quality gate

Search terms from a 7-day sample show over 80% relevant before any
budget raise [judgment].

## Output

`campaign-build` ([template](../templates/campaign-build.md)).

## Failure modes

- Broad keywords with no negatives (inherited accounts).
- Calls untracked so call-led businesses look unprofitable.
- Ads in English for Arabic searches, and the reverse.

## Spend guardrail

Launch paused; first day cap at the plan's daily budget; no raise
until the first 72 hours pass ([launch](launch-72h.md)).

## Effort

Three to five hours per campaign for a first build.
