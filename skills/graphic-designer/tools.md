# Tools

Verified: 2026-12-06

For each tool: what you use it for, settings that matter, limits, what a
program can do through its API or command line, pitfalls. Plans and
limits change; read the live page before relying on a limit.

## Canva

- Use: template-led social, ads, resizes, brand kits and templates.
- API: Canva's REST APIs support autofill from brand templates
  (async job; Canva Pro, Teams or Enterprise users), design export,
  resize, asset upload and more; autofill is limited to 60 requests
  per minute per user [S44].
- Export formats: jpg, png, gif, pptx, mp4, pdf, csv and HTML; jpg
  quality up to 100; PNG lossless flag and transparent background;
  Pro export quality may fail where premium elements are not
  purchased; download URLs last 24 hours; 20 export requests per
  minute per user [S45].
- Resize: needs a plan with premium features; each side 40 to 8,000
  px, area up to 25 million px [S46].
- Pitfall: preview APIs can change without notice. Missing field
  names in autofill are skipped silently, so validate the dataset.
- Arabic: check text shaping and mirrored layout in the final export.

## Figma

- Use: design, components, variables, prototypes, specs.
- REST API: image export as jpg, png, svg or pdf at scale 0.01 to 4,
  32 megapixel cap, image URLs expire after 30 days [S47]. The
  variables API is available to full members of Enterprise
  organisations only [S48]. Rate limits depend on plan and seat
  type (rules updated 17 November 2025) [S49].
- Pitfall: tokens in Figma variables on lower plans are not
  reachable through the API; export tokens with a plugin or keep a JSON
  source file.

## Adobe Creative Cloud

- Photoshop: raster, retouching, composites, PSD templates. Export As
  for web: JPEG quality 80 to 90 per cent, convert to sRGB on, metadata
  none [judgment]. Photoshop API v2 takes files to 5 GB, UXP scripting,
  Generative Fill and Expand, remove background and autocrop [S50].
- Illustrator: logos and icons; SVG with outlined text, PDF for print;
  scripts or actions batch artboard exports. API scripting model is not
  stated on its page [unverified].
- InDesign: flyers, brochures, decks; PDF/X export with bleed and
  marks; data merge for variants; UXP scripting, also on InDesign
  Server [S52]. The Middle Eastern edition gives Arabic shaping and
  justification [unverified].
- After Effects: animated banners and video covers; H.264 for video, a
  PNG sequence then gifski for GIF; command-line render with aerender
  [judgment].
- Express: quick resizes and templates for non-designers [judgment].
- Firefly: text-to-image through an async API with custom models,
  composites and upscaling; the response returns a seed per image
  [S51]; generative fill and expand in the apps.
- Pitfall: Photoshop smart-object and live-font files need the client
  to have licences to edit; PDFs and images do not [S26].

## Image tools on the command line

- sharp (Node): jpeg, png, webp, gif, avif output; jpeg quality 1 to
  100 with an optional mozjpeg encoder; webp quality default 80; avif
  quality default 50 with effort 0 to 9 [S53].
  Example: `sharp(in).resize(1600).webp({ quality: 82 }).toFile(out)`.
- ImageMagick: `-quality`, `-strip` to remove profiles and comments,
  `-resize`, `-colorspace`, `-density` [S54]. Strip removes embedded
  profiles: add the sRGB profile back or convert first.
- cwebp: `-q` 0 to 100 default 75; `-lossless`; `-near_lossless`;
  `-alpha_q`; `-resize` [S55].
- avifenc: `-q` 0 to 100 (100 lossless); `--speed` 0 to 10 default 6 (0
  slowest) [S56].
- oxipng and SVGO: lossless PNG optimisation and SVG clean-up;
  SVGO strips editor metadata and redundant values [S75]; run `--help`
  for the flags before scripting.
- ffmpeg and gifski: gifski has `--quality`, `--lossy-quality`,
  `--motion-quality` (lower is smaller but noisier) and downsizes
  large input unless width is set [S57]. ffmpeg `palettegen` and
  `paletteuse` make a palette for the whole clip and apply it when
  encoding a GIF [S76].

## AI image models

- OpenAI image API: current model names change; sizes: recommended
  1024 x 1024, 1536 x 1024, 1024 x 1536, custom sizes in multiples of
  16 within stated limits; png, jpeg, webp output; transparent
  background with png or webp; reference images via edits; no seed
  parameter on its page [S58].
- Gemini image API: 1K, 2K, 4K output (4K only when the client's brief
  asks for it in writing), up to 14 reference images, and a SynthID
  watermark on outputs [S59].
- Stability Ultra: seed, nine aspect ratios, image-to-image, 150
  requests per 10 seconds [S60].
- Firefly: see Adobe. Seed returned in output; custom models help
  consistency [S51].
- Midjourney: no first-party API confirmed for this pack
  [unverified].
- Pitfalls: model names and limits change monthly; record the model
  and date per asset. Text rendering and brand consistency remain weak
  across tools [S58].

## Ad network specs (reference)

Google Ads uploaded display ads: image 150 KB, GIF 30 s and slower than
5 FPS, HTML5 ZIP 600 KB and 40 files [S61]; responsive display image
sizes [S62]; IAB lightweight guidance [S63]. See banners playbook.

## Script pattern for batch export

1. Source file in `02-source`; export master PNG at largest size.
2. A script lists targets from the matrix; for each, resize, convert,
   compress, name, write the manifest row.
3. A check script verifies weight, size, name regex and that every
   matrix row has a file. Done when the script returns no failures.

## site_look (the agency's own tool)

- Use: see one page of the client's own site as a person does, and
  read facts measured in it (title, headings, links, forms, weight,
  load times, console errors, fonts, colours).
- Settings: `address` and `view` (`desktop` or `mobile`); nothing else.
- Limits: twelve looks a task at the client's pages and six at a rival's
  own website, a failed look counted; 45 seconds a look; up to four
  pictures. Only the client's own site, a link given at intake, and a
  rival's own website that a signed research dossier or competitor
  watch names. The assessments come before the dossier, so they look at
  no rival's site. Private and local addresses are refused.
- Does not: type, log in, send a form or keep a cookie. A page behind a
  sign-in is refused: write "not seen: behind a sign-in".
- Pitfall: a load time is one lab reading from one machine; a fact
  that could not be measured says so, and is never filled in.

## brand_kit (the agency's own tool)

- Use: have the brand kit built from your identity decision, under the
  signed brand guidelines: logo files as true vectors, colours, type,
  tokens, a guide and a manifest of every file with its hash.
- Settings: `decision` (the signed brand guidelines), `key` (a new
  one for each build) and `identity` (the decision as data: palette,
  mark shapes on a grid, wordmark text and font, clear space, smallest
  sizes, contrast pairs, type).
- Limits: the package's own checks (contrast against WCAG AA, the mark
  legible at its smallest size, clear space, no colour outside the
  palette, Arabic joined and right to left). A refusal lists every
  reason in the package's words; nothing is written on a refusal.
- Does not: trace a picture, take a font whose licence is not on
  record, or build without signed guidelines.
- Pitfall: CMYK values are a starting point for a printer's proof,
  never exact. Say so when you hand the kit on.

## film_finish, act export-picture (the host's finishing tool)

- Use: write a signed design deliverable's master as each platform's
  own file: its format, colour space, pixel size and ratio, from the
  delivery profile of the placement. One call names the stored picture
  sheet (each picture's lossless master, its ratio and, for a layout
  the plan designed, the composition to render again), the `profiles`
  (placements) and a new `key`. A carousel's slides go in the sheet in
  order. The call answers at once with a job; call act `wait` for it.
- Gate: the production plan and the design deliverable are signed. The
  plan's `ratios` are the shapes you designed; the host reads them and
  your brand colours itself, and writes nothing for a shape the plan
  lacks. It never crops or stretches a picture to another shape.
- Gives: a file for each placement and slide, each through the
  profile's checker and a colour check after encoding (brand colours
  and text edges against the master), and an act recorded for each.
- Limits: JPEG quality and chroma are the product's judgement, marked
  so, where the platform's pages state none. No viewer looks at a
  picture.
- Pitfall: a master smaller than the largest size wanted is refused,
  not enlarged; render it larger.
