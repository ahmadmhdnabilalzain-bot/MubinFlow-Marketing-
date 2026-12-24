# Brand stewardship and art direction

Use when turning brand guidelines into a site, briefing the
`graphic-designer` for icons, type or imagery, or reviewing any
visual work before it goes into a build.

Verified: 2026-12-10

Map: who owns what, 14; guidelines to digital rules, 27; personality
to behaviour, 54; icon brief, 75; judging visual work, 93; art
direction outputs, 102; recognition without the logo, 114; failure
modes, 142.

## Who owns what

- The `graphic-designer` produces brand assets, iconography and the
  brand kit (`brand_kit`), under the creative-director's identity
  decision. Their craft lives in their own packs; this file holds only
  what the web-developer needs to brief and judge it.
- The web-developer owns how the brand behaves on screen: type scale,
  colour use, layout rhythm, imagery rules, icon use, and the digital
  narrative of each page.
- The `arabic-editor` owns Arabic wording; the `copywriter` owns
  English wording. Design and words are built together; see
  [UX writing](ux-writing-and-content.md).

## Translate guidelines into digital rules, in order

1. **Read the signed guidelines and list every rule that has a screen
   equivalent.** Logo clear space, colours with ratios, type families,
   imagery style. Done when each rule maps to a token or a component
   note; a rule with no mapping is raised with the owner.
2. **Test brand colours for the screen.** Contrast at 4.5:1 and 3:1;
   dark mode if the client wants it. [S10] A failing colour gets an
   accessible variant from the `graphic-designer`, never a quiet
   change by the web-developer.
3. **Choose type for both scripts.** With no brand or concept font,
   use Inter (Inter Display from 20 px) and IBM Plex Sans Arabic; a
   client brand font is kept (4lu). At most two families and up to three
   weights, to hold font weight near the 150 KB WOFF2 aim (the
   performance budget). [judgment] See
   [media and fonts](media-and-fonts.md).
4. **Build the type scale** (see
   [design system](design-system-and-tokens.md)); Arabic gets its own
   line height and a slightly larger size, since Arabic at the same
   point size looks smaller than Latin. [judgment]
5. **Set imagery rules:** subject, crop, treatment, and what never
   appears. Healthcare and finance have claim limits;
   see [compliance](../../compliance/SKILL.md).
6. **Brief iconography** (below), then review what comes back.
7. **Write the digital story of each page:** the one promise in the
   headline, the proof, the offer, the action, in that order.

## Turn personality into behaviour

A word like "premium" is a behaviour on the page, never a look.
Write each brand attribute as what the page does, then check the
page does it. [judgment]

- **Precise**: a strong grid, clear data hierarchy, one typeface
  held to a scale. Not decorative rules everywhere.
- **Approachable**: warmer colour, plain words, friendly feedback.
  Not cartoon icons or slang.
- **Premium**: restraint, tactile imagery, excellent type and
  spacing. Not black and gold or glow.
- **Innovative**: an original interaction or data view that shows
  capability. Not neon or random futuristic effects.
- **Industrial**: confident structure, technical diagrams, real
  sites, practical data. Not stock factory photos.

Space without hierarchy is not premium. Pair this table with the
[style materials](style-materials.md) sheet: the attribute is the
reason, the material is the answer.

## Brief for icons and illustration

Send the `graphic-designer` a one-page brief:

- Use: where the icons sit and at which sizes (16 to 24 px, one colour; 4sf).
- Style: stroke or fill, stroke weight in px at 24 px, corner radius,
  a grid (24 px with 2 px padding), outline colour token.
- Set size: the list of names (small interface icons only; a picture of a
  service or amenity comes from a picture model, 5bd).
- Arabic and RTL: which icons mirror (arrows, back, send, progress)
  and which do not (clocks, logos, phone, media play, check marks).
  [S48]
- Delivery: SVG, optimised, `currentColor` fill so one file takes any
  token; a sprite for repeated use; each icon has an accessible name
  or is hidden from screen readers.
- Accept when: icons match at 24 px and 16 px, contrast 3:1 against the
  background [S10], and the set passes a side-by-side weight check.

## Judge visual work

Rendered work, yours or another's, is judged with the
[design review](../checklists/design-review.md): the idea first, then
never-ship items, then bends. Direction is given as outcome plus
constraint ("the headline must read in two seconds at 390 px"), never
taste ("make it pop"). A brand conflict goes to the creative-director,
not to the client directly. [judgment]

## Art direction outputs

When the site is sold with a brand, or the creative-director is not
in the loop, the web-developer's art direction is written as five
things and attached to the spec: the concept in a few sentences;
the moodboard
([brand design references](brand-design-references.md)); the
rationale (why this fits this buyer); the art-direction rules (type,
colour, imagery, motion, what never appears); and a final critique
of the built page against all four. A direction that cannot be
explained by fit is decoration. [judgment]

## Recognition without the logo

The converse of the swap test (move the logo to another client and
nothing changes): cover the logo and name on the captured page and
ask whether the page still reads as this client rather than as the
category. An agent runs it, with no one asked:

1. Capture the client's page and two rivals' pages with
   `web_capture`, phone and desktop.
2. Mask each logo and name. Describe each page from type, colour,
   texture, image family, motion and voice alone, in one line.
3. Pass when the client's line differs from both rivals' lines on at
   least three of the six, and each difference is a decision recorded
   in the material sheet. Fail when the three lines could be swapped.

A pass by the agent shows distinctness on the page only. Whether real
buyers recognise the brand is UNVERIFIED: we recruit no one; a customer
sample is the client's own step. [judgment]

## How this agent gets the result

- Figma, Illustrator: the client's designer or the `graphic-designer`;
  the agent briefs and reviews from exported screens.
- It looks at a live page with `site_look` and reads the fonts and
  colours actually used.
- It never produces logos or brand files itself: only the
  `graphic-designer` calls `brand_kit`.

## Failure modes

- A hex value copied from a screenshot instead of the guidelines.
- Web fonts that lack Arabic glyphs, falling back to a system font
  with a different weight. Catch: render an Arabic paragraph.
- Icons with mixed stroke weights from two sets.
- Any stock or free-library photograph: use the client's own, a
  generated picture within the fidelity rules, illustration or type.

## Worked example: Tharwa Advisory

Guidelines give navy and gold. Gold on white is 2.1:1, so gold is kept
for rules and large display type on navy and a darker bronze is
requested for small text. Type: one Latin and Arabic family, two
weights per script, about 110 KB. The icon brief lists nine small interface
icons,
24 px grid, 1.25 px stroke, mirrored arrows only. The page story:
promise, three proofs, one offer, one action.

## Choosing

- **Guidelines as tokens, or as a PDF**: tokens (colour, type, spacing,
  radius) for any build; a PDF is the client's reference and is read
  once. Does not fit: a brand with no guidelines, where the first job
  is a minimal kit from the `graphic-designer`, not a build.
- **Icon set, or custom icons**: a licensed open set (checked for
  licence on the day) when the brief is a service or catalogue site;
  custom icons only when the icon carries the identity.
- **Photography, illustration or 3D**: photography for trust (clinic,
  law, hospitality, real rooms); illustration when the subject cannot
  be photographed; 3D only when the object has a job. [judgment]
- **Reviewing visual work**: judge against the signed guidelines first,
  taste second; a note that cannot be tied to a rule is an opinion and
  is labelled as one.
- **Trap**: briefing the designer with the finished layout. Brief the
  decision and the constraint; the designer returns options.
