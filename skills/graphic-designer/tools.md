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

## Round-53 tools: when to use each and how to read it

These arrive in the agency's packages in round 53. The description
here is what each is for and how a designer reads its answer; the
exact call is in the package's own notes, and a tool that is not yet
in your tool list is simply not used. None of them makes a design
decision: each gives a measurement or a draft that you look at.

### Colour ramps and pairs (`packages/brand-kit`)

- Use: when a client has one or two brand colours and the piece
  needs tints, shades, a dark-mode partner or a text colour that can
  be read on a brand ground. It builds a ramp in OKLCH with even
  lightness steps from one hex, a dark counterpart of the ramp, and
  a read of any text and ground pair.
- Read: a pair's answer gives the WCAG ratio, the APCA lightness
  contrast (signed: negative means light text on a dark ground) and
  one `pass`. A pair passes only when both tests agree for the
  stated use (body, large, other, mark). Treat a split verdict as a
  fail for body text; the two methods disagree most on mid tones
  and dark grounds, which is exactly where brand colours sit.
- Read: an even ramp is even in lightness, not in appeal. Look at
  the steps as swatches beside the brand colour; chroma falls where
  the screen gamut runs out, so a vivid brand colour can give dull
  light tints. Choose the steps you will use (usually three or four)
  and ignore the rest.
- Use for a pair that fails by a little: move one lightness step,
  read the ratio again, repeat; report the step actually taken (the
  colour framework, "Smallest passing step").
- Does not: choose the palette, or replace the 4.5:1 floor in this
  pack; APCA is read beside WCAG, never instead of it.
- Pitfall: a pair that passes for `large` used at caption size.

### Token capture from a client's site (`packages/brand-kit`)

- Use: at assessment or before a first piece for a client with a
  live site and no guidelines: it reads colours, type, spacing,
  radii and shadows from captured pages into design-token JSON.
- Read: the result is what the site uses today, not what the
  brand intends. A colour found once is probably a mistake on
  the site; eleven near-greys mean there is no system yet. Use it
  to describe the gap in `assessment-design` and to propose a
  closed set; do not adopt it as the brand without the Creative
  Director.
- Pitfall: fonts named in the capture carry no licence. The fonts
  framework still applies.

### Raster to vector (`packages/vectorise`)

- Use: to turn a pencil sketch, a brush texture, a paper edge or a
  generated picture into clean SVG for a pattern, a texture or an
  illustration base. It traces, simplifies paths, snaps
  near-straight lines and near-circles, and reports node counts
  before and after.
- Read: a large fall in nodes with the shape still true is a good
  trace. A high count after simplifying means the source was noisy:
  clean the picture and trace again instead of shipping heavy
  paths. Open the SVG over the source at 400 per cent and look at
  corners and curves; snapped circles and lines can tidy away a
  wobble that was the charm of the sketch.
- Never: a traced logo. A mark is rebuilt on the grid by the
  `logo-designer`; a traced path is never a final mark. The same
  rights rule applies to a traced picture as to its source.

### Shaped Arabic and kashida in print (`packages/business-kit`)

- Use: when a printed piece carries running Arabic: a brochure, a
  report, a bilingual card. The package renders shaped,
  bidirectional text to PDF and PNG and can justify Arabic lines
  with kashida, the stretch bar, in place of wide word gaps. The
  `business-kit-designer` operates it for kit jobs; for a campaign
  piece ask for the render through the Creative Director or use the
  tool if it is in your list.
- Read: look at every justified paragraph at print size. Good
  kashida is nearly invisible: one stretch in a word before any word
  has two, none inside lam-alef, none beside a vowel mark. Rivers
  of white mean the line needed a stretch it did not get; a line of
  long bars means the measure is too narrow for justified setting,
  so set that column ragged.
- Read: the package has the Arabic read back from the render by an
  automated reader. A passed read-back means the letters joined and
  ran in the right direction; it does not mean the page is well
  composed. That judgement is yours and the Arabic Editor's.
- Pitfall: automatic kashida is for running text. Lettering for a
  title is drawn or set by hand and judged as artwork.

### Motion templates (`packages/motion-html`)

- Use: you do not render motion. When a static piece needs a logo
  reveal, kinetic type, a lower third or an end card, hand the
  `motion-design` role the signed master, the brand tokens and the
  ratio list; the templates take their look from the tokens.
- Read: judge the returned clip on its last frame first. It should
  be your static piece, exactly.

## Choosing

- Social set for a client's own staff: Canva or Adobe Express with a
  brand and locked templates (see
  [Express](library/d39/adobe-express-depth.md)).
  Not a layered Adobe file they cannot open.
- A press job: a layout app with PDF/X export and preflight. Not a
  web design tool.
- Animated banner or lower third: After Effects with a template
  for editors (see [After Effects](library/d39/after-effects-depth.md)).
- Concept or texture image: a generator, with its terms read (see
  [Midjourney](library/d39/midjourney-depth.md)). Not for logos.
- A program must drive the tool: pick one with a documented API and
  read its rate limits today. Not a tool with no API.
- Free route: see the free-tool playbook.

## Traps

- Plan limits and API access change; the line above each tool was read
  on the date at the top; read the live page.
- Tools that autofill silently skip missing fields; validate.
- Export limits (size, expiry of download links) bite batch jobs.
