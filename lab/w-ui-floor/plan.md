# w-ui-floor: what the references do that ours did not

Looked at by eye on 17 and 18 December 2026: our baseline (round r0,
`lab/w-ui-floor/ours/r0`, not committed) beside the three closest
references of each family, from the pictures in `lab/w-ui-floor/rivals`
(held in the references repository, listed in `rivals.sha256`). Six
libraries were captured; Tailwind UI is behind a sign-in on every page it
sent us to, so it is "not seen" and was not got round.

What was wrong with ours as a whole (the wireframe look):

- Every control and card had a 2px dark border and a flat grey fill; no
  depth, no hairlines, no shadow, no states beyond a colour change.
- One weight of heading, no scale: a section title and a card title read
  alike, no eyebrow, no support line, tracking untouched.
- Icons only inside a few cards; none in fields, buttons, lists or tables.
- Pictures were flat poster shapes; no light, no grain.
- Sections were left-aligned strips with half of the width empty.
- No signature: nothing in it said whose it was.

What every reference does and ours did not: 1px hairline borders, one
shadow scale, 8 to 12px corners, tinted states on hover, focus and
selection, icons in controls, a soft glow or a dotted field behind the
hero, pill badges with a dot, tabular numerals for prices and counts.

## Families and the three closest references

| Family (components) | Closest three | What they do that ours did not |
|---|---|---|
| actions-inputs (7: cta-banner, cta-split, sticky-cta, contact-form, newsletter-form, quote-form, whatsapp-card) | shadcn/ui, Untitled UI, HeroUI | Hairline fields with a leading icon and a glow ring on focus; buttons with an inner highlight and a lift; selected choices as tinted tiles with a drawn tick; two-column forms with the title beside; CTA panels on a textured field. |
| navigation (8: navbar, breadcrumbs, tabs, announcement-bar, language-switch, pagination, footer-columns, footer-minimal) | Aceternity UI, Magic UI, Radix Themes | A blurred sticky bar with a pill for the current page; tabs and language as a segmented control; chevron breadcrumbs; square pagination with a filled current page; a dark announcement strip; footers with small caps column titles. |
| cards-lists (10: service, team, blog, product, case-study, location cards; feature grid, bento, alternating, checklist) | shadcn/ui blocks, Radix Themes, Aceternity UI | Cards on a hairline with a soft shadow that lifts on hover; icon tiles; a thumbnail that bleeds to the edge and zooms on hover; avatar rings; one large dark lead tile in a bento; picture frames with a bezel. |
| proof (6: three testimonial forms, logo wall, logo marquee, trust badges) | Magic UI, Aceternity UI, Radix Themes | Avatars and a quotation glyph on each quote; a ruled logo grid in one box; a marquee with faded edges; badges as icon tiles. |
| overlays (4: modal, accordion, faq, cookie-notice) | shadcn/ui, Radix Themes, HeroUI | Blurred backdrop, a header rule, a footer with the buttons at the end, a round plus that turns to a mark when open, the FAQ title beside the list. |
| data-display (7: stats, progress bars, countdown, timeline, process steps, gallery grid, before-after) | shadcn/ui blocks, Magic UI, Aceternity UI | Stat cells in one ruled card with large tabular numerals; a thin meter with a glow; separate flip tiles; a node timeline of cards; a handle knob on the comparison; hover zoom on tiles. |
| pricing (3: tiers, table, package builder; period-based, no toggle) | Magic UI, Untitled UI, shadcn/ui | One dark featured plan with a glow and a lifted edge; tick marks in discs; a table with small caps heads and row hover; a builder as a ruled list with a total line. |
| hero (3: centred, split, lead) | shadcn/ui blocks, Magic UI, Aceternity UI | A pill badge with a dot and arrow; a very large tight headline; a dotted field and a top glow; media in a bezel with a shadow. |

## What was rebuilt, inside the fixed palette

Colour comes only from the fixed palette (ink, ink-2, paper, the mark
yellow, and tints made from them; no new hue). The look is made from:

- Tokens: hairline, card fill, three shadows, a glow from the mark, and a
  dark scope that re-makes its own tokens inside a light page.
- Buttons, inputs, choices, cards, badges, pills, tabs, tables, dialogs,
  accordions, meters, timelines, plans: all re-drawn on those tokens.
- A signature: the mark colour as a small diamond (brand, eyebrow, role),
  warm lit spheres on ink for every picture, and a glow behind the lead
  element of a section.
- Arabic (modern standard, right to left) is the same design mirrored by
  logical properties; no letter-spacing or capitals in Arabic.
- Pictures: lit spheres, rings, a fine grid and grain, in the ink and mark
  colours, made by `MarketingArt` from a seed.
- Layout: forms, meters, timelines, before-after and the package builder
  put the title beside the content from 56rem; grids hold three columns.

Behaviour and its tests did not change. The pricing component stays
period-based, with no monthly or yearly switch.

## Where it stands

Judged beside the six libraries that could be seen, five rounds, medians of
three runs from round 6: see `live-run.md` and `final-scores-r7.md`. No
family is yet at or above the best reference on every aspect; the next
change for each is in the report to the lead.

