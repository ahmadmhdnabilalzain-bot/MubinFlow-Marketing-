# Template: landing-page-spec

Artifact id `landing-page-spec`. Producer: `cro-specialist`. Sign-off:
`performance-lead`. Read the
[spec playbook](../playbooks/landing-page-spec.md) first. The client
approval line is for claims, prices and legal wording on the page; the
page goes live only through a release by a person. A field with nothing
to say reads "Not known:" and how it will be found, or "Not
applicable:" and why.

```
# Landing page requirements (`landing-page-spec`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `cro-specialist`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `marketing-strategy` v<n>, `measurement-plan` v<n>,
  `performance-report` v<n>, `optimisation-plan` v<n>
- Sign-off: `performance-lead`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is

## Purpose
- Offer and audience: one line each.
- Main action: the one action the page exists for, as button label and
  type: whatsapp | call | form | booking | purchase.
- Traffic source: the ad group or campaign id that sends visitors.
- Success measure: macro conversion, target rate with its basis,
  lead-quality gate as a percentage.

## Message match
- Ad promises copied exactly: headline, offer, price, language.
- First-screen promise for each ad.
- Variant pages needed per intent or language, and why.

## Page structure
- Sections top to bottom; for each: name, the visitor's question it
  answers, content required with word limits, owner (agent id),
  component notes for the developer.

## First screen
- Headline, support line, main action, proof element and image.
- What is visible without scrolling at 360 by 640 CSS px.

## Proof and trust
- Each proof item: where it sits, its source, who gave client approval.
- Local trust signals: licence line, address, phone and WhatsApp,
  payment methods.

## Form and contact route
- Fields in order: type, required or not, and why each exists.
- Phone field rules, WhatsApp route with prefilled text, call route,
  booking widget.
- Validation, error text and thank-you behaviour in both languages.

## Bilingual and RTL
- Languages shipped, switch placement, mirrored layout rules, numerals,
  fonts, and the Arabic copy source.

## Technical requirements
- Page weight budget: copied from the web-developer pack's performance
  budget file, landing page column, with the vitals targets.
- Events to fire: copied from `measurement-plan` v<n> by its event
  names; this spec defines none.
- Accessibility: tap target size, contrast, labels.
- No pop-ups on first load; exceptions stated.

## Compliance and client approval
- Claims needing the client's named signer; legal text; price and VAT
  display; link to the compliance pack file used.

## Launch and test plan
- QA steps, launch date YYYY-MM-DD, who makes the release, rollback
  condition.
- First test queued, or why the page cannot be tested.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| risk, dependency or decision | agent id or role | date |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds `landing-page-build` to budget, events | date |
| `copywriter` | writes the copy for each section | date |
| `graphic-designer` | produces the hero and proof visuals | date |
| `ppc-specialist` | points ad groups to the page once live | date |
```
