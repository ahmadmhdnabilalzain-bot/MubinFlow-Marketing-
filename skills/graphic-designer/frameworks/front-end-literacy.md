# Front-end literacy for the designer

Verified: 2026-12-10

## When to use

Use when a design will be built in HTML and CSS, by a developer, a CMS
theme or a no-code builder, and you need to know what the medium can
and cannot do, so you design what can ship. `dev-handoff.md` holds the
spec format; `responsive-layout.md` the layout system. The web-developer
pack owns the build, the CMS choice and the code; you do not write
production code, you write what a developer needs and judge whether the
build matches.

## What the browser does that a design file does not

1. Text reflows. Width, font and language change line breaks; a design
   with fixed breaks is wrong in the other language.
2. Fonts load late. Until they arrive the browser shows a fallback;
   ask for a named fallback with matched metrics and for the Arabic
   face to load with the page (`font-governance.md`). A variable font
   can replace several files with one [judgment].
3. Layout shifts if sizes are not known: give images a ratio and size
   [S100].
4. Pixels are CSS pixels; a 3x phone screen has three device pixels per
   CSS pixel, so ask for assets in 1x and 2x (3x for sharp edges)
   (`formats.md`).
5. Colours are sRGB on the web. Wide gamut exists but is not safe to
   rely on across browsers; design in sRGB unless the client has a
   reason [judgment].
6. Direction is a property. Right to left is set by `dir="rtl"` and
   logical properties flip margins and padding automatically [S98];
   physical `left` and `right` do not.
7. Dark mode is a media query and a second set of colour tokens
   (`tokens.md`); design it or tell the client it is not covered.
8. Motion respects the user's setting; build the `reduce` branch
   [S97].

## What CSS does well (design with it)

- Flexbox and grid: rows, columns, equal height, wrapping cards.
- `clamp()` for fluid type and space [S102]; container queries for
  components that sit in different widths [S99].
- Aspect ratio, object-fit (crops images in a box), gradients, masks,
  blend modes, filters, shadows, rounded corners, variable fonts,
  scroll snapping, sticky positions.
- Logical properties for Arabic (`margin-inline`, `padding-inline`,
  `inset-inline`, `text-align: start`) [S98].
- Custom properties (CSS variables): tokens live here; theme, language
  and season swap by changing a set.

## What is hard or costly (say it before drawing it)

- Text on an image with a gradient scrim: needs a fixed contrast check
  on every crop (`text-in-images.md`).
- Curved or free-form text paths, text in complex shapes, heavy
  overlapping layers and pixel-perfect blend effects.
- Per-letter animation of Arabic: unsafe (`arabic-in-motion.md`).
- Blur and large shadows on mobile: slow; heavy parallax: slow and a
  motion risk.
- Custom scroll behaviours and full-screen video backgrounds on phones:
  weight and battery; give a poster still.
- A hero text baked into an image: not selectable, not searchable, not
  translated; live text on top of an image instead.
- Very thin hairlines (under 1 px) and subpixel alignment: render
  differently on screens.
- Email: HTML in email supports far less than a browser; Outlook
  desktop uses a different engine; background images, web fonts and
  Arabic support vary by client; design emails as tables of simple
  blocks with live text and a plain fallback [judgment; verify with the
  email specialist's pack].

## No-code and CMS limits

- Webflow, Framer, WordPress with a page builder, Shopify:
  each gives a fixed set of components, styles and breakpoints;
  the web-developer pack owns the choice. Design inside the platform's
  grid and style panel; ask which breakpoints it offers (many give a
  few fixed widths), whether it supports right to left per page and per
  element, how it handles custom fonts and whether the client can edit
  without breaking the layout [judgment].
- Shopify and other store-platform themes: product cards, filters and
  cart pages are theme parts; a custom design means a theme edit; check what the
  theme's Arabic version looks like before promising [judgment;
  unverified: platform pages not read in this task].
- The client's editors: give them locked components and a "do not
  change" note; free text areas break layouts.

## How to read a build against the design

1. Open at 320, 360, 768, 1024, 1440 px, in both languages.
2. Compare to the spec: tokens (the computed colour, size, space),
   states, order, image ratios, fonts loaded, reduced motion.
3. Use the browser's developer tools to read computed values; `site_look`
   reports fonts and colours measured on the page.
4. List differences as a table: where, expected, found, severity,
   owner. Done when each is fixed or accepted in writing.
5. Run the accessibility tests of `wcag-22-design.md`.

## Tools and how the agent gets the same result

- Figma Dev Mode (inspect, compare versions, annotations, Code
  Connect) is for the developer; the plan matters (Professional and
  above) [S103]. The agent gets none directly; it writes the equivalent
  spec and `site_look` returns measurements.
- Browser developer tools: `site_look` and `packages/site-runtime`
  give the same readings to the agent.

## Worked example (Sahaab Skin Clinic landing hero)

Design asks for the headline baked into a 1.9 MB photo. Rewrite: live
headline over a 120 KB WebP in 3 widths, ratio 4:5 at 360 and 16:9 from
768, a dark scrim at 55 per cent checked against the lightest crop for
4.5:1; Arabic version with `dir="rtl"` and `text-align: start`; fonts
loaded with a matched fallback. Expected: layout shift near zero, no text
in the image; verify after the build.

## Failure modes

- Designing a layout a template builder cannot do.
- Fixed pixel line breaks; text in images.
- No fallback font: the page jumps when the font loads.
- Physical left and right in the Arabic version.
- Promising an email design with web fonts and a video.

## If results are bad, check first

Is the failing part something the platform cannot do? Change the design
to what the medium holds before asking for a workaround.

## Choosing

- A page that must reflow: design with real content and breakpoints.
  Not fixed line breaks.
- An effect the browser cannot do cheaply (heavy blur, large
  animated shadows): ask the developer before signing off.
- A custom font: ask for named fallbacks with matched metrics and
  an Arabic face loaded with the page.
- A no-code builder: design to its blocks. Not beyond them.
- Near alternative: an image for a complex shape; it costs
  accessibility and weight.

## Traps

- A design with text baked into the image.
- Hover-only states, which touch screens never show.
- Full-screen video heroes on UAE mobile networks without a poster.
