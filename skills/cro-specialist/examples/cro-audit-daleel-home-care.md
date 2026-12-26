# Contact and buy check (`cro-audit`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-06
- Author: `cro-specialist`
- Status: signed off
- Built from: `website-build` v1
- Sign-off: `creative-director`, 2026-12-06

## Scope
- Business: home maintenance, Abu Dhabi and Al Ain (fictional client).
- Build: `daleel-build-1`.
- Pages: `en/index.html`, `en/ac-repair.html`, `ar/index.html`,
  `ar/ac-repair.html`.

## Verdict
- Result: fail.
- Summary: the repair page in both languages gives a visitor no way to
  call or ask for a quote, and the English button does not say what it
  does.

## Findings
- F1. Page: `en/ac-repair.html`. Problem: no way to call or ask.
  Evidence: no phone link, chat link, form or button to the contact
  page. Recommendation: add a call button and a WhatsApp link under the
  price. Owner: `web-developer`.
- F2. Page: `ar/ac-repair.html`. Problem: no way to call or ask.
  Evidence: the same page in Arabic, with the same gap. Recommendation:
  add the same two links. Owner: `web-developer`.
- F3. Page: `en/index.html`. Problem: the button does not say what it
  does. Evidence: the only button reads "Start". Recommendation: "Get a
  quote". Owner: `copywriter`.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| None | - | - |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | fixes F1 and F2 | before approval |
| `copywriter` | writes the F3 button | before approval |
