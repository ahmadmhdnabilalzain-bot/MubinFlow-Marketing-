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

- Photoshop: raster, retouching, composites. Photoshop API v2 supports
  files to 5 GB, UXP scripting, Generative Fill and Expand, remove
  background and autocrop [S50]. Content Credentials in the
  desktop app are opt-in and labelled Beta [unverified].
- Illustrator: vector and logos; scripting is available; its API page
  does not state its scripting model [unverified].
- InDesign: layout, print, long documents; supports UXP scripting,
  also InDesign Server [S52]. Use the Middle Eastern edition for
  correct Arabic shaping and justification [unverified].
- Firefly API: text-to-image through an async endpoint, custom models,
  composites and upscaling; the response returns a seed per image
  [S51].
- Adobe apps by name [judgment unless tagged]:
  - Photoshop: retouching, composites, PSD templates; export sRGB
    JPEG quality 8 to 10 or PNG; Export As or Generator for batches.
  - Illustrator: logos and icons; save SVG with outlined text, PDF for
    print; scripts or actions batch artboard exports.
  - InDesign: flyers, brochures, decks; PDF/X export with bleed and
    marks; data merge for variants; Middle Eastern edition for Arabic.
  - After Effects: animated banners and video covers; render
    H.264 for video, a PNG sequence then gifski for GIF; Lottie via a
    plug-in; command-line render with aerender.
  - Express: quick social resizes and templates for non-designers;
    the embed SDK now needs business approval [unverified].
  - Firefly: image generation, generative fill and expand; credentials
    attach on export; API above.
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
  SVGO strips editor metadata and redundant values [unverified for
  flags; run `--help` before scripting].
- ffmpeg and gifski: gifski has `--quality`, `--lossy-quality`,
  `--motion-quality` (lower is smaller but noisier) and downsizes
  large input unless width is set [S57]. ffmpeg `palettegen` and
  `paletteuse` improve GIF colour [unverified].

## AI image models

- OpenAI image API: current model names change; sizes: recommended
  1024 x 1024, 1536 x 1024, 1024 x 1536, custom sizes in multiples of
  16 within stated limits; png, jpeg, webp output; transparent
  background with png or webp; reference images via edits; no seed
  parameter on its page [S58].
- Gemini image API: 1K, 2K, 4K output, up to 14 reference images, and
  a SynthID watermark on outputs [S59].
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
