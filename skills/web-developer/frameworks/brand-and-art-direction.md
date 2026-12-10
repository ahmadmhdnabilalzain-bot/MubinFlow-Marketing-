# Brand stewardship and art direction

Use when turning brand guidelines into a site, briefing the
`graphic-designer` for icons, type or imagery, or reviewing any
visual work before it goes into a build.

Verified: 2026-12-10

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
3. **Choose type for both scripts.** One family that has Latin and
   Arabic, or a matched pair; at most two families and 2 to 3 weights
   per script, to hold font weight under budget (about 100 to 150 KB
   of font data). [judgment] See [media and fonts](media-and-fonts.md).
4. **Build the type scale** (see
   [design system](design-system-and-tokens.md)); Arabic gets its own
   line height and a slightly larger size, since Arabic at the same
   point size looks smaller than Latin. [judgment]
5. **Set imagery rules:** subject, crop, treatment, and what never
   appears. Healthcare, finance and real estate have claim limits;
   see [compliance](../../compliance/SKILL.md).
6. **Brief iconography** (below), then review what comes back.
7. **Write the digital story of each page:** the one promise in the
   headline, the proof, the offer, the action, in that order.

## Brief for icons and illustration

Send the `graphic-designer` a one-page brief:

- Use: where the icons sit and at which sizes (16, 24, 32 px).
- Style: stroke or fill, stroke weight in px at 24 px, corner radius,
  a grid (24 px with 2 px padding), outline colour token.
- Set size: the list of names (every service, every amenity), so the
  set is built once.
- Arabic and RTL: which icons mirror (arrows, back, send, progress)
  and which do not (clocks, logos, phone, media play, check marks).
  [S48]
- Delivery: SVG, optimised, `currentColor` fill so one file takes any
  token; a sprite for repeated use; each icon has an accessible name
  or is hidden from screen readers.
- Accept when: icons match at 24 px and 16 px, contrast 3:1 against the
  background [S10], and the set passes a side-by-side weight check.

## Judge visual work: a review in five passes

1. Brand: logo, colour, type match the guidelines.
2. Hierarchy: the eye lands on headline, then proof, then the action,
   in a squint test (blur the screenshot).
3. Accessibility: contrast, focus, text size, state design.
4. Consistency: spacing from the scale, components from the system.
5. Craft: alignment, optical balance, Arabic typography, image quality.

Write each finding as: where, what, why it matters, the fix. A junior's
work gets the reason, not only the correction: that is how a senior
raises the team's level. [judgment]

## Mentorship and art direction

- Give direction as outcome plus constraint ("the headline must read
  in two seconds at 390 px"), not taste ("make it pop").
- Review in two rounds at most per asset: structure and brand first,
  polish second.
- Keep a short decision log per site: choice, reason, date.
- When the client's taste conflicts with the evidence, show the
  measured fact (contrast ratio, test result) and give two options.
- Escalate a brand conflict to the creative-director, not to the
  client directly.

## How this agent gets the result

- Figma, Illustrator: the agency or client designer; the agent briefs
  and reviews from exported screens.
- It looks at a live page with `site_look` and reads the fonts and
  colours actually used.
- It never produces logos or brand files itself: only the
  `graphic-designer` calls `brand_kit`.

## Failure modes

- A hex value copied from a screenshot instead of the guidelines.
- Web fonts that lack Arabic glyphs, falling back to a system font
  with a different weight. Catch: render an Arabic paragraph.
- Icons with mixed stroke weights from two sets.
- Stock imagery that contradicts the brand or the claim rules.

## Worked example: Tharwa Advisory

Guidelines give navy and gold. Gold on white is 2.1:1, so gold is kept
for rules and large display type on navy and a darker bronze is
requested for small text. Type: one Latin and Arabic family, two
weights per script, about 110 KB. The icon brief lists nine services,
24 px grid, 1.5 px stroke, mirrored arrows only. The page story:
promise, three proofs, one offer, one action.
