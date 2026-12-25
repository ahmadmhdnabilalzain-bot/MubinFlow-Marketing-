# Page check (`cro-audit`)

Fictional client and site, for the shape of the document.

- Client: Daleel Home Care
- Version: v1, 2026-12-25
- Author: `cro-specialist`
- Status: in review
- Built from: `marketing-strategy` v2, the built site
- Sign-off: `creative-director`, pending

## Scope

- Site: the staging build.
- Action wanted: book.
- Pages checked: Home, AC service, Contact; English; phone and laptop.

## Verdict

fail: two pages do not let a phone visitor book.

## Findings

- F1. Page: AC service. Language: English. Device: phone. What is there:
  the "Book a visit" button links to "#". Fix: link it to the booking
  form. Owner: `web-developer`. Status: open.
- F2. Page: Home. Language: English. Device: phone. What is there: the
  first screen reads "Quality you can trust" and offers no action. Fix:
  name the service and add "Book on WhatsApp". Owner: `copywriter`.
  Status: open.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| confirm the WhatsApp number | account-manager | before approval |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | fixes F1 and places the F2 button | before approval |
| `copywriter` | writes the F2 first screen | before approval |
