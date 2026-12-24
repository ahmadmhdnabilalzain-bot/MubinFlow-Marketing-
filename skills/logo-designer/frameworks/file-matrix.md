# Framework: the file matrix

Verified: 2026-12-14

## When to use

Use it to know which files the client receives, what each is for, and
whether the brand kit (`packages/brand-kit`) writes it. The kit writes
every file from the signed decision; you never export by hand. The
usual final set of a logo job (vector masters, transparent and flat
rasters, colour, mono and reversed versions, an icon form and a short
guide) is common practice, not a standard [S7].

## The matrix

Status: W = the kit writes it today; L = the kit's file writers of
round 32 add it (check `manifest.json` of the delivery: a file the
manifest does not list was not written); N = not written; the
hand-over says so.

- SVG: web and source; paths only, no live text, under 10 KB. W.
- PDF, RGB vector: sharing and office use; outlined. W.
- PDF, CMYK, marked PDF/X-3: print; a named profile, an ink limit, a
  trim box; needs Ghostscript on the machine. W.
- PDF/X-4: print with transparency and an embedded output intent;
  offer only if a printer asks [S10]. L.
- EPS: older print shops and vinyl cutters; PostScript, outlined,
  flat, no transparency. L.
- Masters: SVG, EPS and PDF, outlined, paths only. Illustrator and
  Affinity open them [S12][S13].
- PNG, transparent, at set widths: office and web. W.
- PNG on ground: social and email; with the paper colour. W.
- JPG, sRGB, on ground: email and forms; quality 90 [judgment]. L.
- WebP: web; quality 82 [judgment]. L.
- ICO: 16, 32, 48 px; add 256 only for a desktop app. W.
- SVG favicon with dark mode and `site.webmanifest`: web [S3]. L.
- PNG icons: 180, 192, 512 and maskable 512. W.
- Android adaptive layers (foreground, background, monochrome) and
  iOS square layers: apps [S4][S6]. L.
- Social avatars: one set per platform, from `platform-specs`. L.
- Variants: colour, one-colour, reversed, black; primary, stacked,
  horizontal, icon only, Arabic only. W.
- Colour sheet: hex, RGB, CMYK start, and the nearest Pantone
  reference, labelled "confirm on the swatch book". W in part.
- Short guidelines: `guide.html`, exported to PDF. W.
- Manifest with a hash for every file. W.

## The kit's five delivery files

One source for the file lists; other files link here and do not
restate them. The kit's five checked names map onto the folder names
(`<slug>-<lockup>-<variant>-<width>.<ext>`) so no file is promised
twice:

- `logo-dark.svg`: the reversed full lockup, for dark grounds
  (`svg/<slug>-primary-reversed.svg`).
- `logo-light.svg`: the full-colour full lockup, for light grounds
  (`svg/<slug>-primary-colour.svg`).
- `mark-only.svg`: the mark alone (`svg/<slug>-icon-colour.svg`).
- `favicon.svg`: the small master with its dark-mode rule
  (`app/<slug>-favicon.svg`).
- `og-image.png`: 1200 x 630 px share picture
  (`social/<slug>-primary-colour-1200.png`).

## Icons for web and apps: what the platform says

From the web manifest reference, read 14 Dec 2026 [S13404]:

- Only `src` is required in each icon entry; give exact `sizes` for
  PNG, and `any` for SVG. Without `sizes` the browser decides.
- `purpose` takes `any` (the default), `maskable` and `monochrome`.
  A maskable icon is drawn with a safe zone, so the system may crop
  the edge: the safe zone is a circle of radius 40% of the side
  [S38200], so a 512 px file keeps the mark inside 409.6 px across
  ([app icon spec](app-icon-spec.md), mask preview and device plan).
  A monochrome icon is used by its alpha channel only; the colour
  is thrown away.
- So three drawings, not one: the full-colour mark, a maskable form
  with the mark inside the safe zone, and a one-colour form that
  survives losing its colour. Never tag one file with all three
  unless it passes all three tests.
- Support is limited (the page says not Baseline), so test the icon
  on the devices the client uses.

## Choosing

- SVG only: fits a web-only brand with a modern audience. Why not
  alone: some contexts still ask for PNG or ICO.
- Full set (this matrix): fits a client with a site, an app and print.
  Why not for a one-page flyer job: unused files cost review time.
- Maskable plus monochrome: fits an installed web app. Near
  alternative, plain `any`: fits a site nobody installs.

## How

1. Read the kit's `manifest.json` after a build; compare it to this
   list. Every `L` or `W` file you promise must be in it.
2. List each absent file in the hand-over under "not included" with
   the nearest master. Done when no promised file is missing.
3. Decode every raster and open every vector (JPG, WebP and ICO are
   decoded by the kit; the open-test by the viewer tools still applies).
4. Names: `<slug>-<lockup>-<variant>-<width>.<ext>`; folders as the
   hand-over playbook lists.

## Worked mini-example

A Rimal Roastery delivery lists 74 files; the manifest shows no
`.ai`, so the hand-over says "AI: not included; use the EPS or PDF
master for the sign shop" (the kit writes SVG, EPS and PDF).

## Numbers

SVG under 10 KB; ICO 16, 32, 48; PNG 180, 192, 512, maskable 512.

## Failure modes

- A PDF renamed with another extension: never done.
- A gradient logo exported to EPS: refused; supply the flat twin.
- A promised format absent from the folder.
- A maskable icon with the mark touching the edge: the crop cuts it.
- A monochrome icon with a white halo: its alpha becomes a blob.
