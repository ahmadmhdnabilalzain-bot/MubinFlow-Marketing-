---
name: design-foundations
description: >-
  Shared knowledge pack on the craft every designer and front-end
  builder needs, held once: type scales, measure, leading, Arabic and
  Latin pairing, a catalogue of 97 free fonts for commercial use
  with licences read from source, spacing, grids, breakpoints and
  right-to-left mirroring, phone-first layout (thumb zones, targets,
  safe areas, forms), interface craft (buttons, forms, navigation,
  states, icons, colour roles, dark mode, focus), and the experience
  heuristics and page-review checks of senior practitioners. Load before
  choosing fonts, sizes or spacing, laying out a phone screen, or
  reviewing a page.
---

# Design foundations

## What this pack is for

Used by the web developer, graphic designer, creative director, Brand
Identity Designer (logo and business kit) and Conversion Specialist. One shelf
for the
rules every screen and sheet obeys, so no pack repeats them. Every rule
has numbers where numbers exist; a number with a tag was read on a page
named in `sources.md`, a number marked judgment is the pack's own call,
and a pattern marked "built and run" was run in Chromium here with a
clean console. UAE only: Arabic and English, right-to-left, the dirham.

## Operating principles

1. Start from the scales: type 12 to 72 px list, space on a 4 px base
   ([type scales](type/type-scales.md), [spacing](
   space/spacing-scale.md)).
2. Body is 16 px or more on a phone; lines hold 60 to 75 characters
   (Arabic 40 to 70), Arabic leading 1.6 to 1.8, tracking 0 ([measure](
   type/measure-leading-tracking.md)).
3. Own work and websites use Inter, Inter Display and IBM Plex Sans
   Arabic unless the client has a brand font. Choose others only from the
   catalogue, whose licences were read; record the licence line in the job
   notes ([licences](fonts/licences-in-practice.md)).
4. Pair Arabic and Latin by alef-to-cap size match and restrict each face
   to its script ([pairing](type/arabic-latin-pairing.md)).
5. Design the phone first: 44 px targets, the lower third for actions,
   `svh` heroes, 16 px inputs ([phone](phone/thumb-zones-and-targets.md)).
6. Write flow-relative CSS so one stylesheet serves RTL and LTR
   ([mirroring](space/rtl-mirroring.md)).
7. Every control has states, focus and a reason to exist ([interface](
   interface/buttons-and-forms.md)); every screen has empty, loading
   and error states ([states](interface/modals-and-states.md)).
8. Explain decisions by heuristic and task, then run the senior review
   ([review](experience/senior-page-review.md)).
9. On websites the web developer's rules override this pack where they
   differ: the never list (items D3 and D4 ban rounded cards, pill
   buttons and pill filter bars), the master guide's spacing scale
   (G11) and its measure cap of 75ch (G15). Other surfaces keep the
   values here.
10. No method here is a default: each has fits and fails lines. Say why
   the chosen one fits this brief and why near alternatives do not.

## Checker

The rules in `scripts/check-scale.mjs` flag
font sizes, spacing and tap-target values off the scale, Arabic
tracking, input fonts under 16 px, removed focus rings and physical
properties. Read the script for the exact limits and apply them to
the page's CSS, which the agent reads with grep, or through `site_check`.

## Router

- [Type scales](type/type-scales.md): read when sizing headings, body
  and captions, naming type roles, or making type fluid.
- [Measure, leading, tracking](type/measure-leading-tracking.md): read
  when lines are too long, tight or loose.
- [Hierarchy and numerals](type/hierarchy-and-numerals.md): read when
  a page is flat, or prices, digits and the dirham sign appear, or a
  brief names a type class, ligatures or thin weights.
- [Pairing Arabic with Latin](type/arabic-latin-pairing.md): read when
  a page mixes scripts, or Arabic looks small or low.
- [Variable fonts and loading](type/variable-fonts-and-loading.md):
  read when picking formats, weights, font-display or fallbacks.
- [Font licences](fonts/licences-in-practice.md): read when a client
  asks if a font may be used, or a font goes in a logo, PDF or app.
- [Arabic sans fonts](fonts/catalogue-arabic-sans.md): read when
  choosing Arabic type for UI, body or forms.
- [Arabic display fonts](fonts/catalogue-arabic-display-serif.md): read
  when choosing Arabic for headlines, luxury, books or play.
- [Latin sans fonts](fonts/catalogue-latin-sans.md): read when
  choosing a Latin sans.
- [Latin serif and display](fonts/catalogue-latin-serif-display.md):
  read when choosing a serif, display, script or mono face.
- [Tested pairings](fonts/pairings-tested.md): read when you need a
  font pair and its `size-adjust`.
- [Fonts by register](fonts/choose-by-register.md): read when a brief
  names luxury, food, tech, government-style, playful or editorial.
- [Google Fonts read](fonts/google-fonts-read.md): read when you need
  the date of the licence and axes check, or the Reserved Font Name list.
- [Spacing scale](space/spacing-scale.md): read when setting padding,
  margins, gaps and rhythm.
- [Grids and widths](space/grids-and-widths.md): read when laying out
  columns, content width and card grids.
- [Breakpoints and containers](space/breakpoints-and-containers.md):
  read when picking breakpoints or using container queries.
- [Density, alignment, optical](space/density-alignment-optical.md):
  read when text looks off-centre or a screen is too dense.
- [RTL mirroring](space/rtl-mirroring.md): read when building or
  reviewing any Arabic layout.
- [Thumb zones and targets](phone/thumb-zones-and-targets.md): read
  when placing buttons and menus or sizing targets.
- [Safe areas and viewport](phone/safe-areas-and-viewport.md): read
  when a bar sits under the notch or a hero is cut off.
- [Forms and keyboards](phone/forms-and-keyboards.md): read when
  building a form, booking or checkout on a phone.
- [Desktop to phone](phone/desktop-to-phone.md): read when a desktop
  design must be re-composed for a phone.
- [Buttons and forms](interface/buttons-and-forms.md): read when
  designing controls and their states, file upload, copy buttons,
  filters, tabs or a before and after slider.
- [Navigation, cards, tables](interface/navigation-cards-tables.md):
  read when designing menus, headers, announcement bars, footers,
  search, pagination, galleries, cards, lists or tables.
- [Modals and states](interface/modals-and-states.md): read when a
  flow interrupts, is empty, loads or fails.
- [Icons, shadows, radii](interface/icons-shadows-radii-borders.md):
  read when styling the details of components.
- [Colour roles and focus](interface/colour-roles-dark-focus.md): read
  when naming colours, adding dark mode or fixing focus.
- [UAE Design System](interface/uae-design-system.md): read when the
  client is a federal entity or names the UAE Design System: fonts,
  scales, tokens, breakpoints, grid, assessment, component fill
  `#90702a` (not AE Gold), pattern tint, Roboto weights.
- [Heuristics](experience/heuristics.md): read when reviewing a page
  or explaining a choice to a client.
- [Architecture and flows](experience/architecture-and-flows.md): read
  when planning a sitemap, a flow or finding friction.
- [Feedback and trust](experience/feedback-and-trust.md): read when a
  page must earn trust or give clearer feedback.
- [Senior page review](experience/senior-page-review.md): read before
  handing over any page, screen or deck.
- [Widths and dimensions](space/widths-and-dimensions.md): read for
  phone viewports, container widths and image sizes in one table.
- [Phone sizes, Arabic](fonts/phone-sizes-arabic.md): body size and
  leading per Arabic family on a phone.
- [Phone sizes, Latin](fonts/phone-sizes-latin.md): the same for Latin.
- [Checker script](scripts/check-scale.mjs): read for the rules.
- [Sources](sources.md): read when tracing any tag [S..].

## Choosing, by kind of brief

- A local service page on a phone: thumb zones, forms and keyboards,
  desktop to phone; type from the Arabic and Latin sans catalogues;
  review with the senior page order.
- A premium or editorial brand: fonts by register and the display
  catalogues, then pairing; keep density comfortable.
- A bilingual form or booking flow: forms and keyboards, RTL mirroring,
  hierarchy and numerals (one digit set).
- A dashboard for staff: compact density, tables, colour roles; a fine
  pointer only.
- A client question about a font in a logo, PDF or app: licences first.
- A page that feels wrong with no clear cause: heuristics, then the
  senior review in order; fix first glance and phone first.

When two files seem to fit, take the narrower one; if both stay in
play, say in the job notes why the chosen one suits this brief.

## Extends, by reference

Graphic designer: `arabic-type`, `font-governance`, `licensing`,
`accessibility`. Web developer: `media-and-fonts`, `responsive-layout`,
`design-system-and-tokens`, `colour-tokens-oklch`, `html-css-foundations`.
Taste: the `taste` pack. This pack holds the numbers; those hold the
workflows.
