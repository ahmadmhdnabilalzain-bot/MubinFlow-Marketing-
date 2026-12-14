# Service-area and map pages

Use when a business serves customers at their door (cleaning, repairs,
delivery, mobile clinics) or has several outlets and wants one page per
place. The profile rules are in the local playbook; this file holds the
page rules.

Verified: 2026-12-14.

Decision rule: a place page exists only if it has facts a customer in
that place needs that the main service page lacks; otherwise the area
is a line in a list on one page.

Map: page test from "Does the area earn a page"; page parts from
"Anatomy"; map embed from "Maps"; choice from "Choosing".

## Does the area earn a page

Answer all four with a fact, not an opinion:

1. Does the client really serve it, with a response time or fee that
   differs from the next area?
2. Is there local demand: searches in Search Console or Keyword
   Planner, or calls from that area in the client's records?
3. Is there unique proof: jobs done there, local staff, access notes?
4. Can the page be written without swapping the place name in a clone?
   Cloned pages with only the place changed are doorway pages and fall
   under Google's spam policies [S26 in the local playbook].

Google asks for a full address only where customers can visit, and
complete, accurate information helps local results [S9500].

Fewer than three yes: no page. Name the area on the main page and in
the profile's service area (up to 20 areas, near the base, see the
local playbook).

## Anatomy

- Title and H1: service plus place, once, in the language of the page.
- First screen: who answers, response time to this area, phone, the
  one action.
- Local proof: 2 to 3 real jobs with area and date, a review from that
  area, staff who cover it.
- Facts that differ: fee or minimum, travel time, building access,
  parking, hours on Fridays and in Ramadan.
- Internal links: up to the service, across to two neighbouring areas,
  down to nothing else. A grid of 50 area links in the footer is the
  doorway pattern.
- Arabic and English twins are separate pages with their own text, each
  linked as a pair (see hreflang in `../../playbooks/hreflang-pairs.md`).
- Markup: `LocalBusiness` or the specific subtype with `areaServed`;
  check against the page content (see
  `../../frameworks/structured-data.md`).

## Maps

- An embedded map helps people; it is not a ranking input to trust
  [judgment]. Embed it on the contact or branch page, below the facts,
  loaded lazily so it does not harm speed.
- Branch pages hold a real address, a staffed hours table and a link to
  that branch's own profile. Branch with no staff on site: no page.

Trap: building 20 area pages for a business that has one office and
calling it coverage; the profile guideline limits the real service
area, so the page set should not claim more.


## Rules read from Google, 2026-12-14

- Profile rules: one profile per business location; a service-area
  business hides its address and sets a service area; separate profiles
  only for separate staffed locations; the service area should not
  extend beyond about two hours' drive; virtual offices are not
  eligible [S14041].
- Doorway abuse includes pages for cities or regions that funnel users
  to one page, and substantially similar pages closer to search results
  than a browseable hierarchy [S14057].
- Content must be helpful and based on first-hand evidence; writing for
  traffic without expertise is a warning sign [S14022].

## Advanced methods

1. Fact table per area: response time, fee, staff covering, jobs done in
   the last 90 days, access notes; a row with fewer than three real
   facts becomes a line in a list.
2. Uniqueness check: remove the place name and compare two pages; if
   they match, merge.
3. Service-area map: draw the real area on a map and give the same list
   to the profile, the main page and the area pages.
4. Branch page checklist: address, staffed hours, phone, team, parking,
   reviews, profile link.
5. Cannibalisation check: no two area pages rank for the same query.
6. Review by pages: after 90 days, pages with under 10 clicks are
   merged with a redirect.

## More traps

- A footer grid of area links.
- Claiming areas beyond the profile's service area.
- Building a page for an area with demand but no coverage.

## Choosing

- One service page with an area list: fits areas within one travel-time
  band and one fee; does not fit areas where fee or time differ.
- Area page per distinct area: fits 3 to 10 areas with demand and proof;
  does not fit 40 near-identical areas.
- Branch page: fits a staffed outlet with its own profile; does not fit
  a delivery hub or a virtual office.
- Programmatic area pages: fits only with real per-area data, see
  `../../frameworks/programmatic-seo-guardrails.md`; does not fit
  name-swap text.
