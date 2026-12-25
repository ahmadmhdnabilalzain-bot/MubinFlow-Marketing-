# Design assessment (`assessment-design`)

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Fictional client, made-up pages: Tharwa Advisory, `tharwaadvisory.example`.

- Client: Tharwa Advisory (fictional)
- Version: v1, 2027-02-15
- Author: `graphic-designer`
- Status: signed off
- Built from: `client-brief` v1; public pages as listed
- Sign-off: `creative-director`, 2027-02-16

## Looked at

- L1: Home page, mobile then desktop, top and two screens down
  - where: https://tharwaadvisory.example/
  - how: seen
  - when: 2027-02-15
- L2: Services page, mobile and desktop
  - where: https://tharwaadvisory.example/services/
  - how: seen
  - when: 2027-02-15
- L3: Team page, desktop
  - where: https://tharwaadvisory.example/team/
  - how: seen
  - when: 2027-02-15
- L4: Contact page with the discovery-call form, mobile
  - where: https://tharwaadvisory.example/contact/
  - how: seen
  - when: 2027-02-15
- L5: The company's LinkedIn page, as far as it loaded without signing
  in: the sign-in wall hid everything below the header
  - where: the page link given at intake
  - how: seen
  - when: 2027-02-15
- L6: Brief: the audience (founders and finance managers), English
  first, the goal (a booked discovery call), no logo file or guideline
  - where: intake
  - how: given
  - when: 2027-02-10

## Coverage

- home: read 1 of 1
- service: read 6 of 6
- about: read 1 of 1
- contact: read 1 of 1
- guide: read 2 of 2

## Findings

- F1: The mark appears in three forms and none is on the favicon.
  - evidence: L1 to L3. Header: wordmark in navy with a gold seal.
    Footer: wordmark in black, no seal. Browser tab: a plain letter
    "T" on blue. L5: the page picture shows the seal alone, cropped.
  - grade: observed
  - weight: high
- F2: The grey body text on white fails the ratio for body text.
  - evidence: L2. Measured grey #8A8F98 on white #FFFFFF is 3.25:1;
    body text needs 4.5:1 [S1]. Navy #1B2A49 on white is 14.25:1 and
    passes. The services copy is set in the grey.
  - grade: observed
  - weight: high
- F3: White text on the gold button fails even the large-text ratio.
  - evidence: L1, L4. White #FFFFFF on gold #C9A24B is 2.40:1; the
    large-text and interface-part minimum is 3:1 [S1]. Navy #1B2A49 on
    the same gold is 5.94:1.
  - grade: observed
  - weight: high
- F4: The one action that matters is the smallest thing on the first
  screen.
  - evidence: L1 mobile and desktop. The picture and a gold "Learn
    more" button lead; "Book a discovery call" is a text link in the
    header. The brief's goal (L6) is the discovery call.
  - grade: observed
  - weight: high
- F5: The pictures do not belong to one family.
  - evidence: L1, L3. A handshake in a glass office on the home page
    reads as stock (origin not checked). Four team portraits on the
    team page use four backgrounds and two crops. Heaviest picture
    1.6 MB, the home hero.
  - grade: observed
  - weight: medium
- F6: Three type families and five weights load for a five-page site.
  - evidence: L1 facts: a serif for headings, a sans for body, a
    monospace used once in the footer; 410 KB in all.
  - grade: observed
  - weight: low
- F7: The home page could belong to any advisory firm.
  - evidence: logo-covered test on L1: navy, gold, a handshake, a
    serif heading. Nothing visible is particular to the firm or its
    free-zone setting. Judged on one page.
  - grade: inferred
  - weight: medium

## Opportunities

- O1: Set the discovery call as the largest action on the first
  screen of every page, in navy on the gold, and remove the second
  button beside it.
  - because: F3, F4
  - effect: the action a visitor is meant to take is the first thing
    the eye finds and can be read
  - effort: small
  - needs: nothing to start; the client approves the change
  - can start: now
- O2: Change the body text colour to the navy already in use, and
  set one rule for text on the gold.
  - because: F2, F3
  - effect: the services copy can be read by a visitor with tired or
    weaker eyes
  - effort: small
  - needs: nothing
  - can start: now
- O3: Fix one version of the mark for header, footer, favicon and the
  profile picture, and ask for the original logo file to do it.
  - because: F1
  - effect: the firm is recognised in every place it appears
  - effort: medium
  - needs: the original logo file from the owner
  - can start: needs-client
- O4: Replace the handshake and the four portraits with one portrait
  set, shot in one place; keep the existing photos until then.
  - because: F5, F7
  - effect: the site looks like a particular firm with named people
  - effort: large
  - needs: a half-day with the partners and their own photographer;
    we cannot yet order a shoot
  - can start: needs-client

## Not assessed

- The LinkedIn page below the header and the managing partner's
  profile: a sign-in wall hid them. A look with the account connected
  would let them be judged.
- Whether any picture or font is licensed: not checkable from outside.
- A logo master, a guideline, the brand's own rules: none given.
- How the pages look in browsers or phones not used here.
- Arabic: the site has no Arabic page; the brief says some owners need
  it. A wordmark in Arabic does not exist in what was seen.
- Whether the design affects enquiries: no analytics are held.

## Do not

- Do not commission a new logo: the mark has a clear seal and one
  navy-and-gold palette; the fault is its use, not its design.
- Do not claim the site meets an accessibility standard: only three
  ratios were measured, and nothing else was tested.

## Top three

1. O1: the action is hard to find on every page.
2. O2: the text most customers must read is below the ratio.
3. O3: three forms of the mark weaken recall.

## Open items

| Item | Owner | Due |
|---|---|---|
| Send the original logo file | Hessa | 2027-02-24 |
| Choose a portrait session date | Arjun | 2027-03-03 |

## Hand-off

| To | What they do next | By |
|---|---|---|
| `creative-director` | Signed it; reads it with the copy one | 2027-02-16 |
| `account-manager` | Reads it into the agency's recommendation | 2027-02-17 |
| `marketing-strategist` | Read it into the win plan | 2027-02-17 |
