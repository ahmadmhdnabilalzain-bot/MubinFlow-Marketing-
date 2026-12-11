# Arabic assessment (`assessment-arabic`)

Fictional client, made-up pages: Rimal Roastery, `rimalroastery.example`.

- Client: Rimal Roastery (fictional)
- Version: v1, 2027-02-22
- Author: `arabic-editor`
- Status: signed off
- Built from: `client-brief` v1; public pages as listed
- Reader panel: passed (editor, Gulf, back-translation), 2027-02-23,
  rewrites 0
- Sign-off: `creative-director`, 2027-02-23, after the panel

## Looked at

- L1: Coverage of five pages' Arabic twins: home full (310 Arabic words
  against 340 English); product page English under an Arabic address
  (language `en`); delivery page partial (90 against 260); checkout
  partial (title and buttons Arabic, labels English); about page not
  looked at
  - where: https://rimalroastery.example/ and its `/ar/` twins
  - how: seen
  - when: 2027-02-22
- L2: Arabic home page, mobile then desktop
  - where: https://rimalroastery.example/ar/
  - how: seen
  - when: 2027-02-22
- L3: Arabic product page for one coffee, mobile
  - where: https://rimalroastery.example/ar/products/yirgacheffe/
  - how: seen
  - when: 2027-02-22
- L4: Arabic delivery page, mobile
  - where: https://rimalroastery.example/ar/delivery/
  - how: seen
  - when: 2027-02-22
- L5: Arabic checkout, mobile, as far as the first step
  - where: https://rimalroastery.example/ar/checkout/
  - how: seen
  - when: 2027-02-22
- L6: Brief: English first, "a strong Arabic-speaking segment", the
  owner's spelling of the name in Latin only, no Arabic sheet
  - where: intake
  - how: given
  - when: 2027-02-17

## Coverage

- home: read 1 of 1
- service: read 6 of 6
- about: read 1 of 1
- contact: read 1 of 1
- guide: read 2 of 2

## Findings

- F1: The name has two Arabic forms (level 3, wrong name).
  - evidence: L2. The header reads "ريمال" (a spelling of the English
    sound); the title tag reads "رمال" (the Arabic word for "sands").
    No sheet exists, so neither is the rule yet; the owner must choose.
    How the owner says the name is a automated check.
  - grade: observed
  - weight: high
- F2: Arabic readers reach English on the pages nearest the purchase.
  - evidence: L1, L3, L5. The product page under `/ar/` holds English
    text; the checkout labels are English and left-aligned on a page
    set right to left (level 4, wrong direction).
  - grade: observed
  - weight: high
- F3: A heading breaks agreement (level 4).
  - evidence: L4. "التوصيل السريعة إلى جميع الإمارات": التوصيل is
    masculine, so the adjective is السريع. Corrected: "التوصيل السريع
    إلى جميع الإمارات" ("Fast delivery to all the Emirates").
  - grade: observed
  - weight: medium
- F4: A spelling fault in a headline line (level 4).
  - evidence: L2. "اطلبه الي باب بيتك" writes الي for إلى. Corrected:
    "اطلبه إلى باب بيتك" ("Order it to your door").
  - grade: observed
  - weight: medium
- F5: Two digit systems on one site (level 4).
  - evidence: L2, L4. "يصلك خلال ٥ أيام من التحميص" uses Eastern
    Arabic-Indic digits; "التوصيل مجاني فوق 200 درهم" uses Western.
    One family should be chosen in the sheet.
  - grade: observed
  - weight: medium
- F6: The register is modern standard throughout what was seen.
  - evidence: L2 to L4. No dialect word appears. For a shop speaking to
    home brewers a lighter Gulf professional register may fit; the
    owner and the sheet decide [judgment].
  - grade: inferred
  - weight: low

## Opportunities

- O1: Put the pages nearest the purchase into Arabic: the product page,
  the delivery page and the checkout labels, set right to left.
  - because: F2
  - effect: an Arabic-speaking customer can buy without meeting English
  - effort: large
  - needs: a connection to the store so the pages can be changed
  - can start: after-connection
- O2: Ask the owner to choose one Arabic form of the name and say how
  it is pronounced; then write it first in the `arabic-brand-sheet`.
  - because: F1
  - effect: the name looks the same wherever an Arabic reader meets it
  - effort: small
  - needs: the owner's answer
  - can start: needs-client
- O3: Correct the three small faults and set one digit family; then
  build the sheet before more is translated.
  - because: F3, F4, F5, F6
  - effect: the Arabic already live reads without a fault a reader
    notices
  - effort: small
  - needs: a connection to the store to apply the fixes
  - can start: after-connection

## Not assessed

- Whether the Arabic home page says what the English says, line by
  line: the English twin was looked at, not compared.
- Arabic in social captions, emails, WhatsApp, packaging and ads: none
  seen. Samples would let them be reviewed.
- How the name is said, a dialect nuance, a religious phrase: none confirmable
  by a model; the owner settles the name, and the gulf-reader's attested-usage
  check (`../../gulf-reader/frameworks/attested-usage.md`) settles the wording.
  No religious phrase appeared on the pages seen.
- Whether letters join correctly on a customer's phone: one rendering
  was seen.
- The about page: not looked at.

## Do not

- Do not translate the remaining pages in bulk before the sheet exists;
  the name, the digits and the register would each be fixed again.
- Do not change the logo's Arabic form until the owner has chosen the
  name.

## Top three

1. O1: the Arabic buyer meets English at the product and checkout.
2. O2: the name is spelt two ways and only the owner can settle it.
3. O3: three plain faults sit on the Arabic that is already live.

## Open items

| Item | Owner | Due |
|---|---|---|
| Choose the Arabic form of the name | Layla | 2027-03-02 |
| Grant access to the store pages | Omar | 2027-03-02 |

## Hand-off

| To | What they do next | By |
|---|---|---|
| `creative-director` | Reads it with the copy one | 2027-02-23 |
| `account-manager` | Reads it into the agency's recommendation | 2027-02-24 |
| `marketing-strategist` | Read it into the win plan | 2027-02-24 |
