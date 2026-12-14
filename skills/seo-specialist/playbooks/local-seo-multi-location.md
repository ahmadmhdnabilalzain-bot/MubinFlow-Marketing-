# Playbook: local SEO at scale (multi-location)

Trigger: a client with three or more real locations, a franchise or
branch network, a clinic group with several sites, or a service
business adding cities. Inputs: `client-brief`, `access-checklist`
(Business Profile and Search Console access), the location master list,
`keyword-map`. Output: a location data sheet, a location-page template
in a `seo-change-set`, a monthly per-location section in the
`ranking-report`. Read [local SEO](local-seo.md) first; this file adds
what changes with scale. Verified: 2026-12-14.

## What a senior does

Treat each location as a business with its own profile, page, reviews
and data, run from one source of truth. Scale the process, never the
content: copying one page with the place name swapped is a doorway
page. [S17040]

## Step 1: one master list

A sheet, owned by a named person on the client side, with one row per
location: legal and public name, address, geo pin, phone, website URL,
primary and secondary categories, hours and holiday hours, services,
languages, parking and access, photos, Business Profile ID, manager.
Done when every field has a source and an owner. All edits start here,
then flow to the profile, the page, the markup and the citations.

## Step 2: decide what is a location

A location is a place customers visit, staffed during stated hours.
Virtual offices, mailboxes and shared desks are not eligible; service-
area businesses hide the address and set service areas. [S14041] Do not
create a profile or a page for a place with no presence. Never add
keywords to a profile name. [S14041]

## Step 3: location pages (site)

1. One crawlable page per real location at a stable URL
   (`/locations/<area>/`), reached from a location hub and from the
   footer; do not hide locations behind a search box or a map script
   that shows no links. [S14027]
2. Each page carries content only that location has: team, address and
   directions, parking, opening hours, local photos, local reviews,
   services and prices offered there, nearby landmarks, language
   spoken, a booking link or call button. Done when the unique part is
   at least half of the visible text [judgment].
3. A hub page per city for networks with many branches; the hub links
   to each branch; branches link back.
   [clusters](../frameworks/clusters-eeat.md)
4. Markup: `LocalBusiness` (or a subtype) per location with its own
   `@id`, `parentOrganization` pointing to the organisation node,
   `geo`, `openingHoursSpecification`, `telephone`; same facts as the
   profile. [S63][entity graph](../frameworks/structured-data-entity-graph.md)
5. Link the profile's website field to the location page, not the home
   page, for multi-location brands [judgment].
6. Arabic pages: each location in both languages with the same facts,
   native copy ([multilingual](multilingual-seo.md)).

## Step 4: profile management at scale

- Ownership: the brand owns the profiles under an organisation or
  location group, with named managers; former agencies and staff are
  removed. Done when no profile depends on one person's email.
- Bulk work: for networks of many locations, bulk edit by spreadsheet
  or API. The Business Profile API is visible only after Google approves an
  access request; default limits are 300 queries a minute per API and
  10 edits a minute per profile, which cannot be raised. [S71][S72]
  Do not mass-edit names or addresses: such edits can trigger
  re-verification or suspension; change in small batches and log them.
- Hours: set holiday and special hours in advance for Ramadan, Eid,
  National Day and the summer schedule; check them a week before
  [judgment].
- Suspension: appeal in the appeals tool with evidence (registration,
  licence, utility bill matching the profile). Never create a duplicate
  profile. Networks with ten or more suspended locations use the bulk
  reinstatement route, attaching a spreadsheet of Business Profile IDs
  with registration, licence or utility-bill evidence. [S141]
- Duplicates: find by phone number and address; request removal or merge
  rather than leaving two.

## Step 5: reviews at scale

1. Per-location goals: volume, recency, rating, reply time. Set the
   goal from the weakest nearby competitor, not an industry average.
2. One consistent, honest ask after the real visit (SMS or WhatsApp
   link, QR code at the desk); same ask for everyone; no gating, no
   incentives: Google removes reviews paid for in cash or kind, and any
   incentive such as a discount or free goods for a review, and treats
   incentivised or biased reviews as rating manipulation. [S39]
3. Reply within 2 working days in the reviewer's language
   [judgment]; replies are written by people who know the branch.
   Complaints with personal data move to private channels.
4. Report per location: count, rating, velocity, share replied.
5. Healthcare and tax: no outcome claims in replies; see compliance.

## Step 6: citations and consistency

Same name, address and phone format across the main UAE and sector
directories; fix the highest-traffic ones first; record the format in
the master list. Consistency over volume. [judgment] Directory lists per
sector are in [UAE](../uae.md).

## Step 7: measure per location

- Profile performance: views, calls, direction requests, website
  clicks by month.
- Local pack position for each location's core terms from a grid of
  points around the site (a geo-grid tracker, if the client licenses
  one), in English and Arabic. [judgment]
- Page performance: clicks and conversions per location page in Search
  Console and analytics; call and booking tracking per location.
- Call-tracking numbers: use as a secondary number only; the primary
  number on the profile and site stays the real one [judgment].
- Find the weakest three locations each month and give each one action.

## Decision points

- Ten locations, one with a weak profile: fix that one, not all ten.
- Two branches in one building or one mall: check category and
  guidelines before creating two profiles. [S14041]
- Brand term demand dominates: report location performance separately
  from brand search so a campaign does not hide a weak branch.

## Tools and how this agent gets the result

- Business Profile Manager and API: the person who holds access edits
  or releases; the agent prepares the sheet and the change list and
  checks results; edits to live profiles are prepared for a person.
  [tools](../tools.md)
- Geo-grid rank trackers (for example Local Falcon, BrightLocal): the
  client's licence; a person exports; not available to the agent.
- Location-page template and markup: a `seo-change-set` for the
  web-developer.


## Settings read from Google, 2026-12-14

- One profile per location; separate service-area profiles need separate
  staff and service areas, and a service area should not extend beyond
  about two hours' drive from the base; practitioners and departments
  inside a business may have their own pages in some cases [S14041].
- Virtual offices and unstaffed co-working offices are not eligible
  [S14041].
- Review rules apply per profile: no incentives, no gating, no quotas
  [S14042].

## Advanced methods

1. Location master sheet. One row per branch: legal name, display name,
   address, phone, hours, category, URL, profile ID, photos date, review
   count; one owner per row.
2. Naming rule. Same brand name on every profile; the branch goes in
   the address or page title, not in the profile name unless it is the
   real-world name.
3. Page template per branch with unique local facts (team, parking,
   nearby landmarks, hours, reviews), not only a name swap.
4. Bulk upload and verification plan by batch of 10 so suspensions are
   caught early.
5. Holiday hours calendar maintained for Ramadan, Eid and National Day
   and pushed to all profiles.
6. Cannibalisation check: two branch pages must not rank for the same
   query; split by area.

## Choosing

- Brief: 3 branches. Manual management with the master sheet.
- Brief: 20 or more. Bulk upload tool, owner roles, a monthly audit.
- Brief: franchise with different owners. Agree who controls each
  profile in writing.
- Brief: pop-up or event site. No profile unless it is staffed and
  has signage; use posts on the main one.

## Failure modes

- Cloned pages. Detect: text similarity across pages above about 80 per
  cent [judgment] (crawler's near-duplicate report).
- Hours wrong on a holiday. Detect: calls to a closed branch.
- Suspension after a bulk name edit. Detect: profile status alerts.
- Review gating or incentives. Detect: policy check; stop at once.
- One person holds all profile ownership. Detect: access audit.

## Worked example: Sahaab Skin Clinic grows to three branches

Sahaab (fictional) adds Dubai Marina and Abu Dhabi branches. Master list
with three rows; one hub and three location pages (Arabic and English)
with each branch's doctors, parking and hours; Dr Reem approves every
medical claim; three profiles with a single group owner; holiday hours
loaded before Ramadan; per-branch review asks after the visit. Monthly
report: calls and direction requests per branch, review velocity, the
weakest branch's one action. No result is promised.

## Effort

Setup 1 to 2 days per location in the first quarter, then 2 to 4 hours
per location a month [judgment].
