# Website assessment of a new client, from outside (`assessment-website`)

- Client: Rimal Roastery
- Version: v1, 2026-12-09
- Author: `web-developer`
- Status: signed off
- Built from: `client-brief` v1 and the pages named above
- Sign-off: `operations-manager`, 2026-12-10

All names are fictional.

## What was looked at
- What: Home page load, mobile view
- Where: https://rimalroastery.example/
- How: seen
- When: 2026-12-09

- What: Page headers and files
- Where: https://rimalroastery.example/
- How: read
- When: 2026-12-09

- What: Platform named at intake
- Where: intake
- How: given
- When: 2026-12-09

## Findings
- Id: f1
- Finding: The home page is heavy on a phone because of one large picture.
- Evidence: Seen on Home page load, mobile view: one picture is most of the
  weight.
- Rests on: Home page load, mobile view
- Grade: observed
- Weight: high

- Id: f2
- Finding: Pages carry no structured data for products.
- Evidence: Read in Page headers and files: none found.
- Rests on: Page headers and files
- Grade: observed
- Weight: medium

- Id: f3
- Finding: The platform probably allows both fixes without a rebuild.
- Evidence: Platform named at intake is a hosted shop.
- Grade: inferred
- Weight: low

## Opportunities
- Id: o1
- Action: Resize and compress the hero picture
- Because: f1
- Effect: It slows the first view.
- Effort: small
- Needs: access to the site files
- Can start: after-connection

- Id: o2
- Action: Add product data to product pages
- Because: f2
- Effect: Search shows richer results with it.
- Effort: medium
- Needs: access to the site files
- Can start: after-connection

- Id: o3
- Action: Add a staging copy before changes
- Because: f3
- Effect: Changes should not touch the live shop.
- Effort: small
- Needs: the host's agreement
- Can start: needs-client

## Not assessed
- What: Security and backups
- Why: They cannot be judged from outside.
- Would let it be: Admin access to the platform.

## What we advise against
- What: A rebuild on another platform now
- Why: The faults are fixable where they are.

## Top three
o1, o2, o3.

## Open items
| Item | Owner | Due |
| Security and backups: Admin access to the platform. | `account-manager` | 2026-12-15 |

## Hand-off
| To | What they do next | By |
| `marketing-strategist` | Take the findings into the research dossier and strategy | 2026-12-11 |
| `account-manager` | Weave it into the agency recommendation | 2026-12-11 |
