# The web never list (part 1: Layout, Surface, Imagery)

Verified: 2026-12-14

THE single never list for every site, page and lab the web agent
builds or reviews (LEDGER 4ix, 4iy, 4iz, 4dx, 4ja). One list; no other
file carries its own copy. A page that shows any item fails, whatever
else it does well. Step one of every build and every review: read it.
Part 2 ([motion, copy, tech](anti-patterns-2.md)) is part of the same
list. Item ids (L1, S1, I1, M1, C1, T1) are quoted in reports.

How each item is checked:
- Mechanical: the named checks of `site_check` (voids, sizes,
  ratio, overflow, covered, states, placeholder, timing, arabic). A mechanical
  pass is necessary, never enough.
- By eye: the cold reviewer looks at desktop and phone stills and
  scroll frames, beside the closest atlas reference, and marks each
  item pass or fail with the frame. Any fail is a page fail.

## Layout

### L1. Generic three-column feature grid
- Rule: no row of identical icon, title and paragraph boxes.
- Why: the first template a visitor has seen on every SaaS site.
- Instead: one dominant module, real product evidence, varied scale.
- Checked: mechanical: `lintNever` (three or more equal columns, card
  grids); by eye: three or more equal sibling cards in one row.

### L2. Cookie-cutter hero
- Rule: no centred headline, subline, two buttons over a static image.
  The first screen follows the owner's shape (4qj): a headline aiming at
  2 to 4 words (a line the client or owner approved stands word for
  word), a lead of 20 to 35 words, one primary button and at most one
  quieter second, a proof line, over a lit or live object that belongs
  to this client.
- Why: it says nothing about this client and is read as a template.
- Instead: the real object or product, lit or live.
- Checked: by eye: swap the logo; if the hero still works, it fails.

### L3. Alternating image and text rows
- Rule: no image left, text right, then flipped, down the page.
- Why: a repeat is not a story; the eye stops reading by row three.
- Instead: the beat sheet; no two neighbours share a structure; no
  stock run of logo strip, bento, quotes, FAQ, CTA: order follows the
  visitor's questions. [judgment]
- Checked: by eye: list each section's structure; any two alike fail.

### L4. Boxed-in monotony
- Rule: not every section in one centred wrapper with equal padding.
- Why: even rhythm is flat; nothing is allowed to be big or close.
- Instead: full-bleed grounds, breakouts, offset columns; text 60-75ch.
- Checked: by eye: the same section width and gap down the page fails.

### L5. Stacked flat colour-block bands
- Rule: no bands of flat colour full of rounded rectangles in a stack.
  One full-screen colour field as a chapter, with real imagery or motion
  on it, is allowed.
- Why: owner ruling 4iz; it reads as a slide deck, not a site.
- Instead: one canvas with depth, grain and light; sections as scenes.
- Checked: by eye: three bands of flat fill with rounded boxes fail.

### L6. Default tiny pill buttons
- Rule: no small default pill buttons as the main action.
- Why: owner ruling 4iz; the action is the page's job and looks timid.
- Instead: a designed action: scale, weight and shape from the brand.
- Checked: mechanical: `lintNever` (pill radius on a button, mock
  browser or window widget); by eye: main action under 44 px fails.

### L7. Voids, filler and covered content
- Rule: no empty band over half a screen; no section of heading only;
  no space without hierarchy (void is not premium); nothing covers
  the headline or the action.
- Why: gaps and pop-ups hide the offer; a filler adds nothing.
- Instead: each section adds a new thing; consent and bars never cover.
- Checked: mechanical: voids, covered; by eye: heading-only sections.

### L8. A page that breaks at some width
- Rule: no sideways scroll, clipped or overlapping text, off-screen
  action, or blank first paint at any width of the list.
- Why: most UAE visitors are on phones; a blank first paint loses them.
- Instead: look at 320 to 1920 px, each chosen language; text is in the HTML.
- Checked: mechanical: overflow, timing; by eye: pictures at every width of the
  list (320, 390, 768, 1024, 1440, 1920 px and a phone held sideways).

## Surface and colour

### S1. Default library look
- Rule: no unstyled Bootstrap or Material, no stock Tailwind shadows.
- Why: shipped defaults make every page the same page.
- Instead: shadows and radii from the project tokens, one light source.
- Checked: by eye: stock `shadow-md` or default radius on cards fails.

### S2. Cliché AI palettes
- Rule: no neon purple-to-blue or rainbow gradients, no bland
  white-and-slate theme, no gold on black as the premium default, no
  gradient-filled headline text unless it is the brand's mark.
- Why: the palette every generated site has; gold on black is the
  Gulf cliché ([Gulf clichés](../taste/gulf-cliches.md)).
- Instead: brand palette, one accent carrying every action.
- Checked: mechanical: `lintNever` (any colour not in `palette.css`,
  4if); by eye: purple gradient button or backdrop is a fail.
- Also fail: a framework's default indigo or violet as the accent
  (Tailwind's `#6366f1`, `#4f46e5`, `#8b5cf6`, `#7c3aed`), and any
  two-stop hero gradient such as purple to blue or blue to cyan.
  Grep the built CSS for the hexes; take the accent from the brand.
  [S46107]

### S3. Flat, lifeless surfaces
- Rule: no flat fill with nothing on it as the ground of a section.
- Why: flat reads as unfinished; depth is how a page feels made.
- Instead: grain, texture, light hierarchy; flat only as a contrast.
- Checked: by eye: zoom to 200 percent; a bare fill ground fails.

### S4. Glass with no edge, or ornament by habit
- Rule: no blurred glass cards without an edge, no tracked caps label
  over every heading, no 01 / 02 / 03 on a list that is not steps, no
  one accented word per headline; no neon outline, glow, floating
  blob, gradient border, cursor trail or custom cursor with no job,
  no pseudo-element with no purpose; no long all-caps heading (caps
  for short labels only). [judgment]
- Why: the tells in [design slop](../taste/slop-design-sound.md).
- Instead: a hairline border or solid fill; number true steps only;
  sentence case for headings.
- Checked: by eye: the swap test; one rival logo on it, nothing breaks.

### S5. Text that cannot be read
- Rule: body under 4.5 to 1, large text and controls under 3 to 1,
  or text over a picture that fails at either crop; no hairline weight
  (a light face thin enough to vanish) for body or key copy.
- Why: unreadable text is lost copy; it is also an access failure.
- Instead: darker token, scrim or solid plate; measure the worst crop.
- Checked: mechanical: ratio (type scale only); compute contrast from
  the tokens; by eye: crops.

### S6. Emoji or stock icons as decoration
- Rule: no emoji icons, no uncustomised icon packs as the visual.
- Why: the generic mark; it cannot carry a brand.
- Instead: a picture-model mark, real photography, or no icon.
- Checked: by eye: the same icon set seen on a rival template fails.

## Imagery

### I1. Hand-drawn placeholder art
- Rule: no CSS or SVG blobs, arches, suns, waves, star patterns,
  primitive shapes as the subject, or label-only tiles. A modelled, lit,
  low-poly world made as one style is allowed.
- Why: owner ruling 4iy: scored 1 out of 10; flat clip-art is no image.
- Instead: generated photography, Blender render, WebGL over a real
  picture or model (5bd), a real product interface, or strong type.
- Checked: mechanical: `lintNever` (an SVG of bare shapes with no
  image or text); by eye: every visual named with its source.

### I2. Generic stock visuals
- Rule: no stock or free-library photograph, no overused 3D blobs or
  glossy orbs.
- Why: buyers read it as a page nobody cared about.
- Instead: product screens, modelled objects, art-directed images.
- Checked: by eye: reverse image search finds the same picture fails.

### I3. Work that would not sit on the reference page
- Rule: no visual accepted on its own; each is judged side by side.
- Why: owner ruling 4iy: a lenient pass was wrong; the bar is relative.
- Instead: open the closest atlas site at the same viewport; compare.
- Checked: by eye: the review names the reference and the frame.

### I4. Placeholder, lorem or broken frames
- Rule: no lorem, empty frame, broken image or "your brand" text in
  any frame, including the Arabic page.
- Why: it is proof nobody finished; one frame spoils trust.
- Instead: real content, or the section is cut.
- Checked: mechanical: placeholder; by eye: a frame-by-frame look.

### I5. 3D with no job or no light
- Rule: no unlit flat mesh, no 3D that only decorates.
- Why: a scene must select, explain or build, or it costs speed for
  nothing.
- Instead: lit object with a clear light side; a poster fallback.
- Checked: by eye: remove the scene; if nothing is lost, it fails.

### I6. Another maker's work
- Rule: no studied site's composition, artwork, film, model or words.
- Why: a lift is theft and ends the client's trust.
- Instead: take the technique, build an original piece for this client.
- Checked: by eye: put the page beside its source; any copy fails.
