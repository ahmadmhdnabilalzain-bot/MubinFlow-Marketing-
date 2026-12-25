# Variable fonts, loading and fallback metrics

Use when choosing file formats, setting `font-display`, stopping layout
shift from fonts, or cutting font weight for phones. The page-speed side
is in the web-developer pack's media-and-fonts framework.

Map: variable axes from "Axes"; sizes from "Weight"; loading from
"Loading"; shift from "Fallback metrics"; licence limits from "Subsetting".

Verified: 2026-12-13

## Axes

A variable font holds a range on named axes: `wght`, `wdth`, `opsz`,
`slnt`, `ital` and custom ones [S24]. In the catalogue: Inter has
`opsz 14–32` and `wght 100–900`; Cairo `wght 200–1000` and `slnt`; Noto
Sans Arabic `wght` and `wdth 62.5–100`; Fraunces `opsz`, `SOFT`, `WONK`.

Decision rule: use one variable file when the page uses three or more
weights or any width or optical size; use a static file when it uses
one or two weights. Default: `font-weight: 100 900` range in the
`@font-face`, then ask for 400, 500 and 600 only. Depart when the family
ships static files only (Tajawal, Almarai, IBM Plex Sans Arabic).
`opsz` auto-applies from font size in browsers; leave it on for text.

## Weight

Real sizes, WOFF2 made from the repository files with fontTools on
2026-12-13 (full set, then subset to one script) [S3]:

- Inter variable: 330 KB full, 88 KB Latin subset.
- Cairo variable: 134 KB full, 57 KB Arabic subset, 57 KB Latin subset.
- Noto Sans Arabic variable: 346 KB full, 222 KB Arabic subset.
- IBM Plex Sans Arabic (one weight): 64 KB full, 34 KB Arabic subset.
- Amiri (one weight): 140 KB full, 87 KB Arabic subset.
- Tajawal (one weight): 18 KB full, 8 KB Arabic subset.

Budget: at most two families and 150 KB of WOFF2 on the first view of a
phone page. [judgment] Noto Sans Arabic variable alone breaks it; use
IBM Plex Sans Arabic at one or two weights (the ruled face) or, for a
client brand, Cairo.

## Loading

- Format: WOFF2 only. Self-host with long cache, or use the Google Fonts
  API, which subsets and compresses automatically [S29].
- Preload one or two files that the first screen needs, with
  `crossorigin`. Preload ignores `unicode-range`, so a preloaded file
  is fetched even where the range would skip it [S29].
- `font-display: swap` for body; `optional` for decorative display
  faces, so a slow file never causes a late swap [S15].
- Split by script with `unicode-range` so an Arabic page does not load
  Latin and the reverse [S27].
- Never block rendering on a font. Measure CLS and LCP after any
  change [S31][S66].

## Fallback metrics

A late swap shifts the layout when the fallback has different metrics.
Match them with `size-adjust` and the override descriptors [S14][S28]:

```css
@font-face { font-family: "Brand Fallback"; src: local("Arial");
  size-adjust: 107%; ascent-override: 90%; descent-override: 22%;
  line-gap-override: 0%; }
body { font-family: "Brand", "Brand Fallback", system-ui, sans-serif; }
```

Built and run: the block parsed with the console clean. Honest limit:
`local("Arial")` failed to load in the Linux test machine (no Arial),
so the fallback only works where the named font is installed. Compute
the numbers per face from its `hhea` and `OS/2` tables, and test on
real Windows and macOS builds. The method is in [S30].

## Subsetting

The OFL treats subsetting a webfont as modification; a family with a
Reserved Font Name must then be renamed [S2]. Faces marked in the
catalogue (Plex, Mada, Reem Kufi, Source Sans 3, Playfair Display,
Scheherazade New, Lora, Merriweather, Readex Pro and more) follow this.
Default: serve the Google-hosted files or the full WOFF2; if you subset
a Reserved-Font-Name family, change its internal family name too.

## Read again (2026-12-14)

- `font-display` periods: `auto` gives a short block period and an
  infinite swap period; `swap` an extremely small block and infinite
  swap; `fallback` an extremely small block and a short swap;
  `optional` an extremely small block and no swap, so a font that
  arrives late is not used on that view [S16003].
- MDN on variable fonts: five registered axes (weight, width, slant,
  italic, optical size); custom axes are upper case in
  `font-variation-settings`, and setting one axis there means
  redeclaring all of them, so prefer `font-weight`, `font-stretch` and
  `font-optical-sizing` where a property exists [S16011].

## Choosing

- Variable or static: variable for three or more weights or any width
  or optical-size axis; static for one or two weights, and for faces
  that ship static only. Weigh the file: a variable Arabic face can cost
  more than two statics.
- `swap` or `optional`: `swap` for body text where brand type matters
  and a late swap is acceptable once the fallback metrics match;
  `optional` for display faces, second-weight files and slow-network
  audiences, where no shift at all matters more than the brand face on
  the first view. [judgment]
- Self-host or Google-hosted: self-host with long cache when the
  licence and the speed budget are under your control; the Google API
  when subsetting by script is wanted without a build step.
- Preload: only the one or two files the first screen needs; a preload
  of a file the page might not use wastes the first fetch.
- Subset: by script with `unicode-range`; never subset a face with a
  Reserved Font Name without renaming it.

Traps: preloading all weights; a fallback with no metric override
shifting the heading; `font-variation-settings` overriding the weight
set by `font-weight`; testing only on a fast connection.
