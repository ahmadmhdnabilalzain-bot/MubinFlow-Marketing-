# Playbook: from requirement to flow, wireframe and prototype

Verified: 2026-12-10

## Trigger

A page, a landing flow, an in-app banner, a booking or lead form, a
microsite or an email series (advice only, not a service we sell)
is to be designed, and no layout exists.
For a single social post or ad use the social and paid playbooks. The
site map of a whole website, the CMS and the build belong to the
web-developer pack; here you design what the designer designs: the
flow of one journey, its screens and states.

## Inputs

`creative-brief`, `landing-page-spec` (the page's job and sections),
`cro-audit` where one exists, `brand-guidelines`, `copy-deliverable`
or the copywriter's draft, `lifecycle-map` for where the person came
from. If the landing-page-spec is missing, ask the Creative Director.

## Steps

1. State the job as one sentence: who arrives from where, wants what,
   and does what next. Done when the sentence has a named source
   (ad, search, QR) and a single end action.
2. List the content a person needs to act, in the order a sceptical
   reader asks it: what is it, is it for me, can I trust it, what does
   it cost, what happens next [judgment]. Done when each question has
   a block or a reason it is absent.
3. Draw the flow: boxes for screens or sections, arrows for choices,
   a mark at each place the person can leave or fail (an error, an
   empty state, a payment fail, a closed clinic). Done when every
   arrow has a label and every error has a screen.
4. Cut the flow: remove every step that does not serve the end
   action; one field fewer is a conversion decision, not a style one
   (`cro-aware-layout.md`). Done when the end action is reachable in
   the fewest steps the client's process allows.
5. Wireframe each screen at 360 px in grey, with real copy in each chosen
   language, no brand colour and no photograph (a tone sketch only). Boxes
   carry: content, priority (1, 2, 3), behaviour. Done when a blind model
   reader can say the order of reading and the action without seeing a word of
   design.
6. Add states to each interactive part: default, focus, filled, error,
   loading, disabled, success (`dev-handoff.md`). Done when no state
   is left to the developer's guess.
7. Draw the Arabic wireframe from the same grid, not by flipping the
   English (`responsive-layout.md`, `bilingual.md`).
8. Prototype only the paths to test: map which tap leads to which
   screen. Done when a blind model visitor finishes the end action
   from the phone-width screens ([usability check](usability-check.md)).
9. Check with `usability-check.md` before high fidelity. Done when
   the top three problems are fixed or logged with a reason.
10. Move to high fidelity (tokens, type, image) only after the
    wireframe has passed. Hand off by `dev-handoff.md`.

## Decisions and thresholds [judgment unless tagged]

- Form fields: each field beyond name, phone and one qualifier asks
  for a reason; measure drop-off per field when data exists.
- Steps: three or fewer between the ad and the end action; a longer
  path needs a progress marker and a way back that keeps entries.
- Redundant entry: do not ask for information already given in the
  same process (WCAG 3.3.7, level A) [S1].
- Consistent help: put a contact option (WhatsApp, phone) in the same
  place on each screen of the flow (WCAG 3.2.6, level A) [S1].
- Never lead with a modal on arrival; a phone user sees a wall.

## UAE specifics

- Start from WhatsApp and phone: many UAE customers expect a
  click-to-call or a WhatsApp button before a form; make it a main
  action beside, not under, the form (`uae.md`).
- Where two languages were chosen: a language switch visible on every screen,
  in its own language ("English" and "العربية"), and a switch keeps the person
  on the same page.
- Phone numbers: allow +971 and local formats; do not reject spaces.
- Consent and healthcare wording comes with the flow
  (`consent-and-disclosure-design.md`); a regulator's approval
  number or licence line has a fixed place on the screen.

## Tools

- Figma (frames, components, prototype links, comments): the app does
  not give the agent Figma; the agent writes the screen list, wireframe
  table and prototype map in the deliverable, and the site build
  follows them.
- Paper or the deliverable's table: a text wireframe (block, content,
  priority, behaviour per row) is a valid wireframe for review.
- Miro or FigJam for flows: not available; use the table.
- `site_look`: reads the client's current page, so the "before" is a
  measured fact, not a memory.

## Quality gate

Flow drawn with errors; wireframes in each chosen language with real copy;
states listed; tested path; end action count; no step lacks a reason.

## Output

A [design-deliverable](../templates/design-deliverable.md) with the
flow table, the wireframe tables, the state list and the prototype map
added to its spec sheet.

## Worked example (Daleel Home Care booking flow)

Job: a person in Abu Dhabi searching "AC repair" lands on the page and
books a visit. Sections: price from AED 290, what is covered, areas
served, the booking form, WhatsApp. Flow: landing, form (name, phone,
area, time), success. Errors: area not served (a screen that offers a
call), slot full (next three slots), phone invalid (inline message).
Arabic wireframe from the same grid; the WhatsApp button sits above the
form at 360. Test path: book a visit on a phone in under 60 seconds.

## Failure modes

- Wireframe with dummy text: it hides the line that does not fit.
- Happy path only: the failing person is the one who calls the client.
- High fidelity first: the client argues colour while the flow is
  wrong.
- Prototype of the whole site: costly and never tested.

## Effort

A single landing flow: about half a day for flow and wireframes in
two languages, plus one test round (`scope-and-estimate-design.md`).

## Choosing

- A single conversion page: one flow, states drawn. Not a site map.
- A lead form: fewest fields the first step needs. Not the full CRM
  list.
- A booking journey: draw the error and empty states. Not only the
  happy path.
- A wireframe first when no layout exists; high fidelity when the
  structure is agreed. Near alternative: a rough sketch; it costs
  checks on real copy.
- A bilingual flow: design both directions, not a flipped copy.

## Traps

- Real copy missing so fields break later.
- A flow that needs a login the visitor does not have.
