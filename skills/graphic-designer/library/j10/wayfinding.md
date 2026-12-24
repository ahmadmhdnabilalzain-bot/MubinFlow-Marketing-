# Wayfinding systems

Verified: 2026-12-14 (Wikipedia pages on wayfinding, ISO 7001 and ISO
7010 read; no UAE authority sign code could be read; sign script run).

Advice only: not a service we sell (4vi).

Use when: a brief is a building, mall, clinic, campus, park or event
site where people must find the way. Not for: one screen or poster
(see [screens at distance](../../frameworks/screens-at-distance.md));
the stand of one exhibitor (see [stand-design](stand-design.md)).

Map: the method from "The method"; reading sizes from "Size"; symbols
from "Symbols"; Arabic and English from "Two languages"; the choice
from "Choosing".

## The method

- Rule: design the journey, not the sign. Walk (or map) every route a
  person takes from each entrance to each destination and mark every
  decision point; a sign belongs at each. [S8642]
- Wayfinding works through orientation (where am I), route decision
  (which way), route monitoring (am I right) and destination
  recognition (I am here). One sign type for each job. [S8642]
- Steps:
  1. Brief: who arrives (visitors, patients, staff), in what state
     (hurried, anxious, with a trolley), from which entrances.
  2. Destinations list, grouped; fewer than seven on one sign
     [judgment]; name each in the words people use.
  3. Decision-point plan on the floor plan: sign family per point.
  4. Sign family: identification, directional, information, regulatory,
     each with one layout and one size set.
  5. Sizes from distance, then materials, lighting, fixing.
  6. Ask the client to tape up full-scale paper prototypes and walk
     them with someone who has never been there.
- Depart when: the building is one room; a good map and two signs are
  enough.
- Trap: naming a place the way the owner does ("Block C") when visitors
  say "radiology"; use the visitor's word and keep one name everywhere.
- Trap: signs added later without a plan; the result is a forest of
  notices. Fix the family first. [judgment]

## Size

- The pack's floor is about 25 mm of letter height per 3 m of reading
  distance [judgment], and 1.5 times more for a moving viewer such as a
  driver or a walker in a crowd [judgment]. Apply by reading
  `scripts/sign-size-check.mjs` over the sign schedule.
- A UAE authority or building owner may set its own sizes and colours:
  ask the client to get the code and the approval route on the day from
  the landlord or authority; record the document. Not read here.
- Mounting height, glare and lighting change legibility more than the
  size rule; test at night if the site is used at night. [judgment]

## Symbols

- Public information symbols (toilets, lift, escalator, information,
  parking) are standardised in ISO 7001; use the standard symbol, not a
  new drawing, for what people expect to recognise. [S8641]
- Safety signs follow ISO 7010 shapes and colours: green for safe
  condition and exits, red for prohibition and fire equipment, yellow
  for warning, blue for mandatory action. [S8640]
- Rule: the exit and fire signs are not yours to restyle; the civil
  defence rules apply and the authority approves them. Mark them
  "supplied by the fire consultant" in the sign schedule. [judgment]
- A brand pictogram set may sit beside the standard symbols for rooms,
  not replace them.

## Two languages

- A UAE building sign normally carries Arabic and English [judgment];
  the Arabic side is the first reading order on a right-to-left sign
  and the arrow direction is mirrored for the Arabic line: see
  [bilingual playbook](../../playbooks/bilingual.md) and [Arabic
  type](../../frameworks/arabic-type.md).
- Give both languages the same weight and the same x-height optically,
  not the same point size. [judgment]
- Numbers: decide Western or Eastern Arabic digits once for the site and
  keep room numbers identical on every sign.

## Ran here

- `scripts/sign-size-check.mjs` run on a two-line schedule: a 60 mm
  lobby line at 10 m (needs 83 mm) and a 100 mm moving-viewer exit
  line at 10 m (needs 125 mm) both printed FAIL and exited 1. Its test
  passes (3 cases). Not run: a site walk; a full-scale paper prototype.

## Choosing

- Full system (journey map, family, schedule): a mall, hospital,
  campus or tower. Misfit: a single shop front.
- Light system (entrance, one directory, door signs): a clinic floor or
  a small office. Misfit: a building with several entrances.
- Event wayfinding (banners, floor graphics, hand-held maps): a
  temporary show. Misfit: any permanent site; it needs materials and
  approval.
- Digital directory: a large site with changing tenants. Misfit: a
  site with no one to update it; it goes stale.

## Quality gate

- Journeys and decision points are mapped; each has a sign.
- Schedule passes the size script; moving viewers flagged.
- Standard symbols used; safety signs marked as supplied.
- Names are the visitor's words, the same everywhere, both languages.
- Authority and landlord approvals named or marked "to get".
- Full-scale paper walk asked of the client; its result recorded or
  marked "not yet done".
