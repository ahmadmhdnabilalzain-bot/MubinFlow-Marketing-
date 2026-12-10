# Playbook: UX and UI architecture

Verified: 2026-12-10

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
   order. [S188] Done when every page has one job, one primary
   audience and one target keyword group from the seo-specialist.
3. **Test the grouping if the site is large.** Open card sort needs at
   least 15 participants per user group; for validation prefer a
   tree test over a closed sort. [S183][S186] Under about 30 pages,
   skip and check the labels in step 8 of the usability test instead.
   [judgment]
4. **Set navigation rules.** Five to seven top-level items; the
   primary action stays visible; labels are nouns the visitor uses;
   Arabic labels are written, not translated, by the `arabic-editor`.
   [judgment]
5. **Draw the key flows.** One flow per money task: entry, decisions,
   form, confirmation, failure. Count the steps and fields.
   Done when each flow shows its error state and its exit.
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
  complexity. [S191] Target 8 fields or fewer for a lead form
  [judgment]; remove any field nobody reads.
- One primary action per screen; the same label for the same action
  everywhere.
- Mirror the whole layout for Arabic from the wireframe stage, not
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

- Figma, FigJam: the client's or agency designer draws them; the agent
  writes the sitemap as an indented list, flows as numbered steps with
  decision points, and wireframes as a block-by-block outline (block,
  heading, content, action, state) that the designer draws.
- Figma also publishes prototypes and sites; the agent does not run
  them. It reviews screenshots or the live link with `site_look`.
- Not available to the agent: drawing, clicking through a prototype.

## Quality gate

Sitemap with a job per page; each key flow has entry, error and exit;
mobile and Arabic wireframes exist; one primary action per template;
labels checked with at least five people in a test.

## Failure modes

- Navigation copied from the competitor. Catch: tree-test labels.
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
confirmation. The tree test of five labels with five technicians' own
customers moves "Annual contracts" to the top level.

## Effort

Sitemap and flows: one day. Wireframes for 4 templates in two
languages: two days. Prototype brief: half a day.
