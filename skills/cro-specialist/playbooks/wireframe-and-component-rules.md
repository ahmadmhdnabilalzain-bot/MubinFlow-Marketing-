# Playbook: wireframes and component rules

Trigger: a `landing-page-spec` needs a structure the designer and
developer can build without guessing; or an audit finding changes a
layout. Output: a wireframe set and a component-rules table inside the
spec ([template](../templates/landing-page-spec.md)). Effort: 3 to 6
hours for one page, two languages.

Who owns what: this agent specifies what each block must do, in what
order, with which words and measures. The graphic-designer owns the
visuals and the design system; the web-developer owns the build, the
component library and responsive code. Name those packs; do not
restyle or code. A wireframe here is a structure note, not a design.

## What a senior does and refuses

- Starts from the visitor's questions and the one action, not from a
  template. Sets order, then size, then words.
- Specifies behaviour and limits (what happens on error, at 320 px, in
  Arabic), because that is where builds drift.
- Refuses: a pixel-perfect mock-up of its own, a new colour or font,
  a component that the client's design system already has.
- Reuses the client's components first; asks the graphic-designer for
  a new one only when none fits.

## Steps

1. Collect inputs: spec goal, message-match table, proof assets,
   brand and system files, analytics events. Done when the list of
   existing components is known (ask the designer or developer; or
   read it with `site_look`: headings, forms, links, fonts, colours
   on the live page, [tools](../tools.md)).
2. Sketch the section order as a one-line list: question each
   section answers, its single job, owner.
3. Draw low-fidelity wireframes: boxes, labels, real copy where it
   matters (the headline, button, price, error). Tools: the client's
   Figma if the designer shares it; otherwise a table or a plain
   markdown block; paper photo is acceptable. Done when a developer
   could build without asking where the button goes.
4. Draw three widths: 360 (phone), 768 (tablet), 1280 (desktop);
   phone first. State which blocks stack, hide or reorder; nothing
   essential hides on a phone.
5. For each page the client wants in Arabic, mirror it: a separate
   wireframe note, not a copy: reading order, icon direction, number and phone
   fields, progress, alignment ([Arabic review](arabic-reader-review.md)).
6. Write the component-rules table (below), one row per component.
7. Add states: empty, loading, error, success, disabled; and the
   event each fires (names from the `measurement-plan`).
8. Run the accessibility rows
   ([accessibility](../frameworks/accessibility-for-conversion.md))
   and the speed budget ([page speed](../frameworks/page-speed-and-mobile.md)).
9. Review with the designer and developer in comments;
   record decisions. Done when each open question has an owner and a
   date.

## Component-rules table

One entry per component: job, rules, states, event.

- Primary button. Job: one action. Rules: verb label; one per
  section; 48 px high on phone; contrast 4.5:1; never two primaries
  side by side. States: default, focus, pressed, loading, disabled.
  Event: from the `measurement-plan`.
- Form field. Job: collect a value. Rules: visible label above; hint
  with an example; type and keyboard set; error beside the field; no
  placeholder as label. States: empty, focus, valid, error. Event: the
  field events in the `measurement-plan`.
- Proof block. Job: cut a doubt. Rules: source, date and approver;
  placed beside the claim it supports. No event.
- Price block. Job: state cost. Rules: AED, VAT stated, delivery cost
  shown. No event.
- WhatsApp button. Job: route to chat. Rules: label and icon;
  pre-filled message; opens the app. States: tapped. Event:
  from the `measurement-plan`.
- Sticky bar. Job: keep the action in reach. Rules: never over focus
  or content; hides on scroll down only if the action stays
  reachable. States: shown, hidden. Event: from the `measurement-plan`.

Entries are samples; copy the real ones from the client's system.

## Rules a senior holds

Verified: 2026-12-14 (sizes and contrast; see below).

- One primary action per view; secondary actions are visibly
  weaker.
- First screen on 360 by 640 holds the promise, proof snapshot and
  action ([message match](../frameworks/message-match-and-first-screen.md)).
- Reading order equals Tab order equals visual order.
- Content ids, not designer names: components are named as the
  developer names them.
- Real content, not "lorem": a wireframe with real headline and
  price shows overflow before build.
- Arabic line lengths and heights differ; leave space, never fix
  heights.
- No new pattern without a reason in the spec; a new pattern costs a
  designer and developer day.

## Tools, and how this agent gets the same result

- Figma or a similar design tool: a senior draws frames and links
  components. This agent writes the structure as text and tables, and
  the client's or agency's designer draws the frames from it; or the
  designer shares the file for comments. The app gives it no drawing
  tool; `site_look` reads a live page only.
- Prototype and click-through (Figma, Framer, Webflow): built by the
  web-developer or designer from the spec; this agent writes the
  tasks to run on it ([usability tests](usability-tests-and-interviews.md)).
- Design-system documentation: read from the client or the designer;
  never invent token values.

## Sizes and contrast: what each body says (read 2026-12-14)

- Text contrast: at least 4.5:1 for ordinary text; the ratio is not
  rounded, so 4.499:1 fails [S18124].
- Target size: ours on a phone is 44 by 44 CSS px for anything tapped, 48
  for the main action, except a link inside a running sentence. W3C's AA
  figure is lower [S18125] and not our line; 44 is its enhanced level
  [S18126].
- Apple: a button needs a hit region of at least 44 by 44 pt [S18127].
- Material: make touch targets at least 48 by 48 dp, about 9 mm; the
  icon may look smaller if the padding fills the target [S18128].
- So the rule above, 48 px on phone, meets all four; 44 px is the floor
  for a tap target on iOS and the W3C enhanced level; 24 px passes the
  W3C minimum only [judgment on which to adopt].

## Choosing

- Primary button and form fields on phone: 48 px or more; they carry the
  conversion.
- Footer links, inline links and dense toolbars: not below 24 px, with
  spacing; say which standard level is met.
- Client in a regulated sector or with a public-sector buyer: name the
  level in the spec; the compliance pack holds any legal position, and
  no claim of compliance is made here.
- Tight layouts tempt a smaller target: add spacing before shrinking.

## Failure modes


- A spec that is a design brief; keep it to requirements.
- Components duplicated under new names. Catch: compare with the
  client's library before listing.
- A mobile wireframe that is the desktop squeezed. Catch: draw 360
  first.
- Forgetting states and errors. Catch: the states column must be
  filled.
- An Arabic page that is a flipped English one with the same copy lengths.
  Catch: Arabic mirrored note and attested-usage check.

## Worked example (fictional)

Sahaab Skin Clinic's laser-hair-removal page. Order: promise and
"Book on WhatsApp" (first screen, 360 by 640); consultation price
range with VAT; doctor and licence line (client's signer approves);
how a visit works; common questions; final action. Component entries:
WhatsApp button (48 px, pre-filled "Laser hair removal enquiry"),
phone field (type `tel`, hint "e.g. 050 123 4567"), proof block (the
clinic's rating with date). Arabic note: button on the right, price
"AED 650" isolated, phone field left-to-right inside the Arabic page.
Developer questions: does a field component exist? Who confirms the
healthcare ad approval line? Owner and date set.
