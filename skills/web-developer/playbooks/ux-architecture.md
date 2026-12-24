# Playbook: UX and UI architecture

Verified: 2026-12-10

Map: steps, 21; page anatomy, 76; decision points, 90; tools, 100;
quality gate, 110; failure modes, 117; worked example, 126.

**Trigger**: a new site, a redesign, a new section, or a conversion
problem that a layout fix will not solve.
**Inputs**: the brief or `landing-page-spec`, the latest
`assessment-website`, keyword and topic map from the seo-specialist,
analytics, the audience notes.
**Output**: sitemap, key flows, wireframes and a prototype brief,
attached to the `landing-page-build` (template:
[build template](../templates/landing-page-build.md)).

The order is fixed: structure, flows, low-fidelity wireframes,
prototype, then visual design. A senior refuses to design visuals on
an unproven structure, because colour hides structural faults. [judgment]

## Steps

1. **Write the requirements as tasks.** List what a visitor must be
   able to do (book, compare, call, pay) and what the business needs
   from it. Done when every requirement is a verb phrase with an owner.
2. **Build the sitemap.** Group content by how visitors think, not by
   how the company is organised. IA is the structure of content;
   navigation is the controls that reach it; design them in that
   order. [S188] Write each page as a record: purpose, audience,
   search intent (from the seo-specialist's map), the one question it
   answers, primary action, required content, proof, links in and
   out, title and description need. Done when no field is blank.
   A page with no search intent and no task of its own merges into a
   parent: no page exists to raise the page count. [judgment]
3. **Test the grouping if the site is large.** Open card sort needs at
   least 15 participants per user group; for validation prefer a
   tree test over a closed sort. [S183][S186] The agency has no
   people in the loop (LEDGER 4cx), so run the tree test as an agent:
   the tree is plain text with no layout or copy, the tasks are the
   step 1 verbs, and a blind model visitor says where it would look
   first. A tree test needs only the tree and the tasks. [S45100]
   Record found, wrong branch and gave up per task, and rename the
   labels that sent it wrong. Add evidence that exists: the search
   terms visitors typed and the analytics path report. Without
   either, mark the labels UNVERIFIED for real visitors, since models
   share each other's biases. Under about 30 pages, skip the tree
   test and read labels against the task list. [judgment]
4. **Set navigation rules.** Three or four header links and one main
   action, which stays visible; labels are nouns the visitor uses;
   Arabic labels are written, not translated, by the `arabic-editor`.
   Group destinations by task. Links go to places and buttons do
   things: a header action is styled and labelled as an action, not
   as a menu item. One behaviour per site across widths: the same
   items, order and labels. Keep convention for navigation, forms and
   checkout (see [familiar against unconventional](
   ../../design-foundations/interface/navigation-cards-tables.md));
   be inventive in composition and detail. [judgment]
5. **Draw the key flows.** One flow per money task. Name the
   stages: entry, intent, questions and objections, decision moment,
   confirmation, follow-up, failure. Count the steps and fields.
   Draw the main flow plus at least one alternative entry (search,
   an ad, WhatsApp, a shared link). Done when each flow shows its
   error state and its exit.
6. **Wireframe at low fidelity**, mobile first, one wireframe per
   template. Boxes, real headings, real field labels, no colour.
   Low fidelity invites structural feedback; high fidelity draws
   comments on polish. [S185] Done when each wireframe names its
   one primary action and its content owner.
7. **Prototype only what must be tested.** Link the two or three key
   flows; a clickable low-fidelity prototype is enough for the first
   test. [S185] See
   [user research](user-research-and-usability.md).
8. **Hand to visual design** with the design-system tokens
   ([design system](../frameworks/design-system-and-tokens.md)).

## Page anatomy rules a senior applies

- Visitors spend about 74% of viewing time in the first two screens;
  put the offer, proof and primary action there. [S190]
- Fewer form fields beat fewer steps: the average checkout was 5.1
  steps and 11.3 fields, and 17% of users had abandoned because of
  complexity. [S191] A first enquiry form has 3 to 6 fields
  [judgment]; remove any field nobody reads.
- One primary action per screen; the same label for the same action
  everywhere.
- Where Arabic is chosen (5bf), mirror the layout from the wireframe
  stage, not
  after visual design. See
  [bilingual RTL](bilingual-rtl-pages.md).

## Decision points

- Single page or site: one offer and one audience means one page
  ([landing page build](landing-page-build.md)); several audiences,
  more than about 8 pages, or search-led content means a site.
  [judgment]
- Mega menu or simple menu: only a catalogue over about 50 products or
  services needs a mega menu; otherwise use a simple menu and search.
  [judgment]

## Tools

- Figma, FigJam: the graphic-designer draws them; the agent
  writes the sitemap as an indented list, flows as numbered steps with
  decision points, and wireframes as a block-by-block outline (block,
  heading, content, action, state) that the graphic-designer draws.
- Figma also publishes prototypes and sites; the agent does not run
  them. It reviews screenshots or the live link with `site_look`.
- Not available to the agent: drawing, clicking through a prototype.

## Quality gate

Sitemap with a job per page; each key flow has entry, error and exit;
mobile wireframes exist, and Arabic ones where chosen (5bf); one primary action
per template; labels checked by the agent-run tree test or by search-term
evidence, else marked UNVERIFIED.

## Failure modes

- Navigation copied from the competitor. Catch: the agent tree test.
- Structure built from the org chart ("About us" first). Catch: ask
  what the visitor came to do.
- Wireframes in Latin dummy text: Arabic headings break the grid.
  Catch: real Arabic copy in the wireframe.
- A flow with no failure state. Catch: step 5 check.

## Worked example: Daleel Home Care

Requirements: book an AC service in Abu Dhabi or Al Ain, buy an annual
contract, call. Sitemap: Home, Services (AC, plumbing, electrical,
cleaning), Annual contracts, Areas (two pages), Book, About, Contact;
8 pages, so no card sort. Key flow: service page, booking form of 6
fields (service, area, date, name, mobile, notes), WhatsApp
confirmation. The agent tree test of five labels against the booking
tasks sends two of five to "Services"; "Annual contracts" moves to the
top level. Real visitors are UNVERIFIED until the search terms exist.

## Effort

Sitemap and flows: one day. Wireframes for 4 templates in two
languages: two days. Prototype brief: half a day.
