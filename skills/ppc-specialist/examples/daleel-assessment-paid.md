# Paid media assessment (`assessment-paid`)

- Client: Daleel Home Care (fictional; the pages are invented)
- Version: v1, 2026-12-06
- Author: `ppc-specialist`
- Status: signed off
- Built from: `client-brief` v1
- Sign-off: `performance-lead`, 2026-12-07

## Looked at
- Inherited Google Ads account, one broad campaign, calls untracked; intake;
  given; 2026-12-06 09:00
- Break-even: AED 45 a booked job; 46% of leads book; intake; given; 2026-12-06
  09:02
- Results for "ac repair abu dhabi" on a phone view; web search; read;
  2026-12-06 09:15
- Results for "ac maintenance contract abu dhabi"; web search; read; 2026-12-06
  09:21
- Same query in Arabic; web search; read; 2026-12-06 09:27
- Client page for AC repair, mobile; daleelhome.example/ac-repair; seen;
  2026-12-06 09:33
- Quote page, mobile; daleelhome.example/quote; seen; 2026-12-06 09:38
- Public ad library for the name; platform library; read; 2026-12-06 09:44

## Coverage

- home: read 1 of 1
- service: read 6 of 6
- about: read 1 of 1
- contact: read 1 of 1
- guide: read 2 of 2

## Findings
- F1 (observed, high): The quote page asks eleven fields before anyone can book.
  Evidence: Eleven fields; one button "Submit request"; row 7.
- F2 (observed, high): The repair page has a phone link but no WhatsApp button.
  Evidence: Phone link in the header only; row 6.
- F3 (observed, medium): The Arabic query shows two adverts and a local pack;
  the client's page is English only. Evidence: Row 5; row 6 language set to
  English.
- F4 (observed, medium): Several rivals bid on the repair query on the day
  looked. Evidence: Three adverts above the organic results; row 3.
- F5 (assumed, high): The inherited campaign is likely to spend on queries that
  are not jobs. Evidence: One broad campaign given at intake; no negatives
  given.
- F6 (observed, low): The public library shows no advert for the name today.
  Evidence: Row 8; proves nothing about the account.

## Opportunities
- O1: Shorten the quote step to name, number and area, and add a WhatsApp
  button, before any spend. Because: F1, F2. Effect: A customer can ask for a
  job in a few taps instead of a long form. Effort: small. Needs: the client's
  web
  person to make the change, or a website order; the dispatcher agrees the
  questions. Can start: needs-client.
- O2: Open a narrow Search campaign on exact repair and contract queries in Abu
  Dhabi, in English and Arabic. Because: F3, F4. Effect: The firm's advert
  appears on the queries that are jobs, with a page that matches. Effort:
  medium. Needs: Ad account access; call tracking on the number. Can start:
  after-connection.
- O3: Read the inherited account's search terms and add negatives. Because: F5.
  Effect: Spend stops going to searches that are not jobs. Effort: small. Needs:
  Read access to the account. Can start: after-connection.

## Not assessed
- Spend, search terms, negatives. Why: No account access. Would let it be: Read
  access to the account.
- Call and form tracking. Why: A tag is not seen from outside. Would let it be:
  The tag manager or conversion list.
- Cost per job and return. Why: Needs tracking and a month of data. Would let it
  be: Tracking, then one month.
- Rival spend. Why: No outside source measures it. Would let it be: None; not
  assessed.
- Quality of adverts and landing pages in the account. Why: Not visible. Would
  let it be: Account access.

## Do not
- Raising the budget on the inherited campaign. Why: Its terms are unread.
- Bidding on rival names. Why: Invites disputes and low return.
- Starting adverts before the quote page is shortened. Why: The page would waste
  the clicks.

## Top three
- O1, O3, O2

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Read access to the inherited ad account | Khalid, owner | 2026-12-10 |
| Agree the three quote fields | Mariam, dispatcher | 2026-12-10 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | Read O1 to O3 into the recommendation. | 2026-12-08 |
| `marketing-strategist` | Read it into the win plan | 2026-12-08 |
