# Playbook: from a short brief to a finished site

Map: read the brief and discovery sheet, 24; the field and rival
matrix, 64; default and directions, 100 to 132; material sheet and
moodboard, 133; hero, 149; spec format, 157; render and filter, 186
to 201; show and hand over, 202; failure modes, 259.

**Trigger**: a client buys "Website Design & Build" on its own, or an
approved estimate arrives for a site. The client picks colours and
writes a short brief; the agent and the team do the rest.
**Inputs**: the inquiry and estimate, the client's colours, the short
brief (what the business does, who for, the feel in a few lines, three
sites they like for feel only), logo and words if they exist.
**Output**: `site-spec`, a staged `site-build`, `site-qa-report`,
`site-handover`.

The order below is the method: understand the field, make widely and
cheaply, build little, look at what was built, and only then filter.
Checks come after the making. Studied pieces are named by file in
[websites index](../../taste/library/websites/index.md); the map of which to
open is in
[studied sites](../frameworks/studied-sites.md).

## 1. Read the brief and ask once

List what is known, missing and unclear: business, audience, the one
action (call, WhatsApp, booking, order), languages, pages, words and
pictures in hand, integrations, host, deadline. Send the gaps as one
message of at most ten questions through the account manager, each
with the default you will use if no answer comes by a stated date.
The language is asked and never defaulted (5bf). [judgment] A second
round is only for an answer that came back unclear.
Nothing paid starts before the spec is complete
([no dead ends](no-dead-ends.md)).

Never invent what is missing. Proof, prices, names and photographs
are supplied or left out.

**Discovery sheet.** Fill what the client can supply; mark the rest
unknown, never guessed.

- Business: legal name against brand name, sector, what is sold,
  revenue model, markets, differentiators, proof points, existing
  brand assets and analytics, who approves and in what order.
- Five questions to answer in writing: why choose this business over
  the alternatives; what proof the visitor needs before the action;
  which question most often delays the decision; which information
  must show at once; what the next most valuable action is.
- Audience, per segment: context of use, the job, knowledge level,
  objections, trust needs, how the decision is made, access needs,
  devices, language. Build profiles from supplied evidence (analytics,
  enquiries, the client's own notes). A persona with no evidence is
  labelled "working hypothesis" and carries the way to check it: the
  analytics report, the client's enquiry log, or a blind task run
  ([user research](user-research-and-usability.md)). [judgment]
- Technical: stack, host, domain, integrations, analytics, sign-in,
  accessibility and security needs. Inspect an existing repository only
  when the host gives access; take its status, lock file and a
  baseline before any change, and overwrite nothing working.

Done when you can say who the site is for, what it must do and how
success is judged. [judgment]

## 2. Read the field

Open three to five studied pieces of the client's kind and two of a
different kind, then look at the client's two nearest rivals with the
capture tool. Write one paragraph: what this category's sites all do.
That paragraph is the benchmark the taste pack asks for
([taste](../../taste/SKILL.md)).

Look at three kinds of rival: direct (same offer), indirect (another
way to solve the same need) and aspirational (a better site in any
field). A rival's design is not its effectiveness: a popular site can
have usability faults, so copy no pattern for its fame. [judgment]

Record each rival as one row of a matrix, with notes marked evidence
or assumption:

- Positioning, page types, navigation, hero, content depth, how the
  offer is explained, pricing openness, proof, conversion steps.
- Phone experience, visual identity, motion, accessibility and
  performance observations (`site_check`), technical stack if visible.
- What works, what fails, the principle worth taking, what must not
  be copied.

Close it with three lists: conventions the buyer expects (keep),
clichés (avoid), and the gap this client can own. Add technical
standards and content needs to the field read: languages, forms,
integrations, media, who writes what. For the look, also name
non-web sources: editorial print, film, packaging, architecture and
physical spaces. See [brand design references](
../frameworks/brand-design-references.md) for the record per source.

Done when you can finish the sentence "every site in this field
opens with...". For a clinic it is a smiling stock face and a
booking button; for property, a sunset render and "price on
request" (`varazdin-novogradnja.md`, weak version).

## 3. Name the default, then move off it

Write down the site you would build without thinking: its hero, its
palette, its type, its section order. The shared list of defaults a
model reaches for is [defaults](../../taste/defaults.md); add this client's
line to its log when the direction is chosen, so that an escape does
not become the next habit.

Then move off the default for a reason taken from this client: its
product, its buyer or its place. "Different" is not a reason.
`kohen-avocats.md` left the courthouse and the Latin motto because a
worried client wants the cost of the first step, not gravitas.

## 4. Write eight to twelve directions, one line each

Each line is a different idea the page could act out, in the form
"the page is a ...": a forge, a counter, a window seat, a table of
belongings. Cheap and wide: no layouts, no palettes, no judging yet.
Lines that restate the default or a UAE cliché are struck.

Pick three and say why each fits this buyer. Then pick one, with the
creative-director when the site is sold with a brand. Keep the other
two: one is the second route if the first fails in the hero.

Also pick the level yourself, from the brief's signals: a brand or
sales brief has depth (live 3D, film or 3D made in advance, picked for
the idea and recorded);
[premium brand sites](../frameworks/premium-brand-sites.md). Never
ask the owner to choose it (`LEDGER.md` 4ik, 4in).

The test of an idea, from the ten patterns: it can be told in a
sentence, and the page still says it with the motion turned off.

## 5. Write the material sheet

One paragraph per material, each taken from the client:
[a style is its materials](../frameworks/style-materials.md). Derive
the colour tokens from the client's colours
([OKLCH tokens](../frameworks/colour-tokens-oklch.md)) and get one
approval. Arabic type is chosen here, in the same pass.

Before the hero, collect six to ten captured references and the media
sheet into a moodboard
([brand design references](../frameworks/brand-design-references.md)).
It is judged against the never list and taste defaults, never copied.
The sheet also names: the signature visual moment, composition and
grid, how it adapts at phone width, its performance limits and the
anti-patterns it avoids.

## 6. Build the hero alone and review it cold

Before any other section exists:
[hero first](hero-first.md). If the cold review cannot say the idea
back, change the hero or change the route. Most of a site's quality
is decided here, while changing direction still costs an hour.
[judgment]

## 7. Write the spec, then build the rest

`site-spec` records what the hero proved: the idea, the material
sheet, sitemap and templates, languages, ambition per page (a brand
or sales site: depth, one of live 3D, film or 3D made in advance (5bb),
plus scroll choreography; restraint only for
content-heavy, form-heavy or very-low-budget pages, reason written), media
list, budgets, host plan, integrations, tracking basics. The
creative-director and the client approve it.

The spec uses this output format, in this order: confirmed facts;
assumptions; unknowns, each with an owner and a date; objective;
audience; conversion goal; pages and their jobs; requirements
(languages, integrations, content, technical); constraints (budget,
deadline, host, brand rules); success metrics with a baseline where
one exists; risks with a mitigation. Claims that need the client's
proof are listed apart and stay off the page until supplied. A fact
without a source is an assumption.

Build on staging, closed to search and behind a password, a section at a
time. Each new section is cut from the same materials and has one job; a
section with no job is cut, not decorated. Words in the client's
languages (5bf) come from the copywriter, and every Arabic line is read
by the automated readers (OCR read-back, glyph shaping, the Arabic gate
(4me)). Media is asked for on one sheet (purpose, section, source and
licence, deadline, fallback); models follow the [3D asset
rules](../frameworks/3d-asset-rules.md). Platform choice: [build
choice](../frameworks/build-choice.md).

## 8. Render and look at every width

Every page, in every language of the order (5bf):
[every width of the list](eight-widths.md). Looking is the step; a passing scan
is not a look.

## 9. Filter

Now, and only now, run
[never ship, may bend](../frameworks/never-ship-may-bend.md) on the
rendered pages, then [pre-launch QA](pre-launch-qa.md) and the
[pre-handoff checklist](../checklists/pre-handoff.md). Record each
bend with its reason. The quality reviewer judges the rendered pages
in a fresh context; weak work is fixed here and never sent to the
client.

## 10. Show, release, hand over

Show staging: link, phone and desktop pictures in each language,
what changes when it goes live, how it rolls back. The client's
owner approves go-live; the client releases (release level, LEDGER 4a); then
[host and domain set-up](host-and-domain-setup.md) and
[hand-over notes](handover-notes.md).

## Revision

The price includes two revision rounds. Feedback must be specific
points on the delivered work, inside the signed brief. The account
manager checks it before the round starts and asks for any vague
point to be made exact. The client may pick another concept within the
day; there is no lock window (4yc). A new direction after that is
refused (4rk). Payment is before work starts. [judgment on the check;
the terms are the owner's]

## Worked example: Wadi Falcon Tours (fictional)

Brief: "desert tours, English and Arabic, warm sand and deep blue,
bookings by WhatsApp; like a calm film."

- Field: tour sites open with a drone shot of dunes, a 4x4 mid-jump
  and "unforgettable adventures".
- Default named: full-screen dune film, sand-and-gold palette,
  three tour cards with icons. Struck.
- Directions written: ten, among them "the page is one night, dusk
  to dawn", "the page is the guide's own map", "follow one falcon".
  Chosen: one night, because the buyer is a family choosing between
  an evening and an overnight tour and wants to know what happens
  when. Second route: the guide's map.
- Materials: a serif with one Arabic calligraphic word per headline;
  deep blue ground that lightens down the page as the night passes,
  sand for type, one ember orange for WhatsApp only; film grain;
  the sky changes with scroll and holds still with motion off;
  real guests at the camp, no stunts. Leaned on: `one-grain.md`
  (one thing followed through time), `simetra-bio.md` (ground colour
  marks a change of chapter).
- Hero: the hour "18:40", the line "the desert starts when the day
  ends", the WhatsApp button, a poster of the camp at dusk. Cold
  review said the idea back; the action was found in two seconds.
- Budgets: poster 160 KB, page 2.1 MB, sky scene 1.2 MB after paint.

## Choosing

- **Full ten-step method**: a brand site or a flagship where the idea
  decides the result. The default for "Website Design & Build".
- **Landing-page path** (spec first, hero reviewed cold, short build):
  a paid page with an offer; message match beats originality.
- **Never a ready-made template** (4tj): every client's design is made
  for them; a builder or CMS may carry a design of our own.
- **Eight to twelve directions** are for new sites; for a rebuild,
  start from the assessment and the studied openings instead.
- Decide by whether the page must be remembered or must convert, and by
  the budget line. [judgment]

## Failure modes

- Checking before making. The rule lists are read first and the page
  is the template that passes them. Catch: step 9 is step 9.
- One direction. The first idea is the category's idea. Catch: the
  list of eight to twelve exists and the default is struck on it.
- Building the page before the hero is reviewed. Catch: no second
  section in the repository until the cold review is on file.
- Five rounds of questions. Catch: one list, with defaults.
- A flat, static brand site that "weighed" the 3D wish and dropped
  it. Catch: the level chosen at step 4 is the top for a brand brief.
- 3D on a form or content page. Catch: ambition per page, in the spec.
- A paid render before the spec is approved. Catch: the launch gate.
