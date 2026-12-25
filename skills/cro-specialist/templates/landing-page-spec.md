# Template: landing-page-spec

Artifact id `landing-page-spec`. Producer: `cro-specialist`. Sign-off:
`performance-lead`. Read the
[spec playbook](../playbooks/landing-page-spec.md) first. The client
approval line is for claims, prices and legal wording on the page; the
page goes live only when the client releases it (release level,
LEDGER 4a), after the automated gates pass (`site-judge`, the
accessibility walk, the Arabic gate). The
header `Release` line records who released. A field with
nothing to say reads "Not known:" and how it will be found, or "Not
applicable:" and why.

```
# Landing page requirements (`landing-page-spec`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `cro-specialist`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `marketing-strategy` v<n>, `measurement-plan` v<n>,
  `performance-report` v<n>, `optimisation-plan` v<n>
- Sign-off: `performance-lead`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
- Release: the client's authorised user, YYYY-MM-DD, level <n> |
  standing release name
- Cold-build read: n blocking questions, YYYY-MM-DD (must be 0;
  add "self-read" when no separate cold reader ran)

## Purpose
- Offer: one line.
- Audience: one line.
- Main action: the one action the page exists for, as button label and
  type: whatsapp | call | form | booking | purchase.
- Secondary actions: other routes, each with its type.
- Traffic source: the ad group or campaign id that sends visitors.
- Success measure: macro conversion and target rate with its basis.
- Lead-quality gate: percentage.
- Basis for the gate: where the percentage comes from.

## Message match
- Ad promises copied exactly: headline, offer, price, language; an
  English gloss after any Arabic.
- First-screen promise for each ad.
- Variant pages needed per intent or language, and why.

## Page structure
- Sections top to bottom; each section has five lines: Section name;
  Visitor question it answers; Content required, with word limits;
  Owner (agent id, or a named person with role); Component notes for
  the developer.

## First screen
- Headline: the words, with the word limit.
- Support line: the words, with the word limit.
- Main action, proof element and image.
- Declares: `piece-is-generated` when any picture on the page will be
  generated rather than supplied by the client (it starts the
  generation plan for the same piece); none otherwise.
- What is visible without scrolling at 360 by 640 CSS px.

## Proof and trust
- Proof items: Markdown table with columns Item, Where, Source, Client
  approval (name and role, or Not known:).
- Local trust signals: licence line, address, phone and WhatsApp,
  payment methods.

## Form and contact route
- Fields in order: one line each with type, required | optional, and why
  the field exists.
- Phone field rules.
- WhatsApp route with prefilled text in each language.
- Call route: tel link and hours.
- Booking widget: name, or "Not applicable:" and why.
- Validation and error text in every chosen language.
- Reply promise: who answers and within how many minutes.
- Thank-you behaviour in every chosen language.
- Consent line under the form: wording and link.

## Bilingual and RTL
- Languages shipped, switch placement, mirrored layout rules, numerals
  and the Arabic copy source.
- Fonts: families and the weight in KB.
- Input handling: script and digits accepted in fields.

## Technical requirements
- Page weight budget: copied from the web-developer pack's performance
  budget file, landing page column, with the vitals targets.
- Events to fire: copied from `measurement-plan` v<n> by its event
  names; this spec defines none.
- Consent handling: as in `measurement-plan` v<n>.
- Accessibility: tap target size, contrast, labels.
- No pop-ups on first load; exceptions stated.
- Build inputs, no placeholders: site stack and hosting name; tag
  manager and container id.
- Form endpoint, field names and types; messaging number and the
  prefilled text, URL-encoded.
- Brand assets: file names, sizes, formats; fonts.
- Consent tool and cookie categories; analytics event names, copied
  from the `measurement-plan`.
- Language and direction settings per page; owners per item.
- An unknown reads "Not known: how found, owner, default used
  meanwhile".

## Compliance and client approval
- Claims needing the client's named signer; legal text; price and VAT
  display.
- Content not allowed on the page, with the reason.
- Compliance pack file used: its name.

## Launch and test plan
- QA steps and launch date YYYY-MM-DD.
- Page release: the client releases the built page (name and role),
  at which level, 0 | 1 | 2, once the automated gates have passed.
- Rollback condition.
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
| `operations-manager` | signs the build against the spec | date |
```
