# Lifecycle assessment (`assessment-lifecycle`)

**Advice only: not a service we sell.**

- Client: Rimal Roastery (fictional; the pages are invented)
- Version: v1, 2026-12-06
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `client-brief` v1
- Sign-off: `performance-lead`, 2026-12-07

## Looked at
- 9,400 addresses on Klaviyo, 6,100 with consent on record; welcome email only;
  intake; given; 2026-12-06 09:00
- Home page, mobile; rimalroastery.example/; seen; 2026-12-06 09:10
- Footer sign-up, desktop; rimalroastery.example/; seen; 2026-12-06 09:14
- Product page for whole beans, mobile; rimalroastery.example/beans; seen;
  2026-12-06 09:20
- Subscription page, mobile; rimalroastery.example/subscribe; seen; 2026-12-06
  09:27
- Cart page, mobile; rimalroastery.example/cart; seen; 2026-12-06 09:33
- Results for the brand name; web search; read; 2026-12-06 09:40

## Coverage

- home: read 1 of 1
- service: read 6 of 6
- about: read 1 of 1
- contact: read 1 of 1
- guide: read 2 of 2

## Findings
- F1 (observed, high): The footer sign-up has one field and the button "Join",
  with no promise. Evidence: One email field; button "Join"; no words of
  consent; row 3.
- F2 (observed, high): The cart has a ticked box to receive offers by default.
  Evidence: Box shown ticked beside the order button; row 6.
- F3 (observed, medium): The site has a WhatsApp button, with no reply time.
  Evidence: Button on every page; no hours; row 2.
- F4 (observed, medium): The Arabic half of the site has no sign-up. Evidence:
  Arabic pages show no form; row 2.
- F5 (observed, high): Only a welcome email runs, so no stage after it is
  covered. Evidence: Given at intake; row 1.
- F6 (assumed, high): The 3,300 addresses without consent on record may not be
  mailable. Evidence: 9,400 less 6,100, given at intake.
- F7 (inferred, high): A customer who reorders has nothing sent to prompt it.
  Evidence: Given at intake; row 1.

## Opportunities
- O1: Untick the offers box, add words of consent in both languages and say what
  the subscriber will get. Because: F1, F2, F4. Effect: New subscribers know
  what they join, and the list grows with a clear record. Effort: small. Needs:
  Edit access to the store; Layla approves the wording. Can start:
  after-connection.
- O2: Build a reorder reminder for whole beans, timed to the roast and the bag
  size. Because: F5, F7. Effect: A customer is reminded when the bag is running
  low. Effort: medium. Needs: Platform access; order data; copy in both
  languages. Can start: after-connection.
- O3: Check the 3,300 addresses against consent records before any send to them.
  Because: F6. Effect: The list is clean before a message goes to it. Effort:
  small. Needs: A consent export from the platform. Can start: needs-client.

## Not assessed
- Consent records and sources. Why: Only the platform holds them. Would let it
  be: An export of consent and its date.
- Sender authentication and reputation. Why: Not visible from outside. Would let
  it be: Domain records; platform reports.
- Results of the welcome email. Why: No access. Would let it be: Platform read
  access.
- List quality and segments. Why: No export. Would let it be: A masked export.
- Reorder timing. Why: No order data. Would let it be: Order dates from the
  store.

## Do not
- Mailing the 3,300 addresses. Why: Consent is not on record.
- Opens as the measure. Why: Apple Mail hides them.
- Signing up to see what arrives. Why: It adds a real address to the client's
  list.

## Top three
- O1, O3, O2

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Export of consent records from the platform | Layla, founder | 2026-12-10 |
| Approve consent wording in both languages | Layla, founder | 2026-12-10 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | Read O1 to O3 into the recommendation. | 2026-12-08 |
| `marketing-strategist` | Read it into the win plan | 2026-12-08 |
