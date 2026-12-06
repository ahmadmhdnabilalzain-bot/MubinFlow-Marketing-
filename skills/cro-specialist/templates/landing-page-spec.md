# Landing page requirements (`landing-page-spec`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `cro-specialist`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `marketing-strategy` v<n>, `optimisation-plan` v<n>,
  `measurement-plan` v<n>
- Sign-off: `performance-lead`, <date>
- Client approval: <name and role>, <date>, <where the proof is>

Read the [spec playbook](../playbooks/landing-page-spec.md) first. The
client approval line is for claims, prices and legal wording on the
page; the page goes live only through a release by a person.

## 1. Purpose

- Client, offer and the single conversion the page exists for.
- Audience and the ad or source that sends them (`ad group` or
  campaign id from the `paid-media-plan` where one exists).
- Success measure: macro conversion, target rate with its basis, and
  lead-quality gate.

## 2. Message match

- Ad promises (headline, offer, price, language) copied exactly.
- Page headline and first-screen promise that matches each.
- Variant pages needed per intent or language and why.

## 3. Page structure, top to bottom

One block per section, in order:

- Section name and the question from the visitor it answers.
- Content required: copy points, proof, media, with word limits.
- Owner: copywriter or graphic-designer, with the brief link.
- Component notes for the web-developer.

## 4. First screen (mobile, then desktop)

- Headline, support line, primary call to action, proof element and
  image, with what is visible without scrolling at 360 by 640 CSS px.

## 5. Proof and trust plan

- Each proof item, where it sits, its source and who approved it.
- Local trust signals: licence, address, phone and WhatsApp, payment.

## 6. Form or contact route

- Fields in order with type, required flag, and why each exists.
- Phone field rules, WhatsApp route, call route, booking widget.
- Validation, error text and thank-you behaviour in both languages.

## 7. Bilingual and RTL

- Languages shipped, switch placement, mirrored layout rules,
  numerals, fonts, and Arabic copy source.

## 8. Technical requirements

- Speed and page weight: copy the budget from the web-developer
  pack's performance budget file (landing page column), and the
  targets for LCP, INP and CLS.
- Events the page must fire, copied from `measurement-plan` v<n> by
  the measurement pack's event names (for example `click_to_call`,
  `click_whatsapp`, `generate_lead`, `booking_confirmed`). This spec
  does not define events. Consent handling as in the plan.
- Accessibility requirements, tap target size, contrast.
- No pop-ups on first load; exceptions stated.

## 9. Compliance and client approval

- Claims needing the client's named signer; legal text; price and VAT
  display. Law and consent: see the compliance pack.

## 10. Launch and test plan

- QA steps, launch date, first test queued, rollback condition.
- Launch is prepared for a person's release; name who makes it.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks and dependencies (assets, copy, signer availability) | | |
| Decisions still open | | |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds `landing-page-build` to budget, events | |
| `copywriter` | writes the copy for each section from the points | |
| `graphic-designer` | produces the hero and proof visuals | |
| `ppc-specialist` | points ad groups to the page once it is live | |
