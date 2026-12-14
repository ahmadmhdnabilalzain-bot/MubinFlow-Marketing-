# Formats, resolution, profiles and compression

Verified: 2026-12-06

## When to use

Use whenever you choose a file type, size or compression setting. For
placement dimensions and platform file limits go to `platform-specs`
and restate nothing from it.

## Format choice

- JPEG: lossy, for photographs. Weak on sharp text and diagrams; no
  transparency [S9].
- PNG: lossless; screenshots, flat graphics, transparency [S9]. Large on
  photos: do not use for photographic feed posts unless the platform
  recompresses poorly and the size is within the limit.
- WebP: stills and animation, better compression than JPEG or PNG,
  transparency [S9]. Global support is about 97% [S11].
- AVIF: stills and animation, better compression again, but MDN says
  support is not yet comprehensive and a fallback is needed [S9]; global
  support is about 96.6% [S10]. Use on the web with a WebP or JPEG
  fallback via `<picture>`. Do not upload AVIF to social platforms.
- SVG: logos, icons, diagrams; scales without loss [S9]. Strip metadata
  and outline text if fonts are not guaranteed.
- GIF: simple animation only; MDN prefers WebP, AVIF or APNG [S9].
  Banners that must be GIF (ad-network rule) stay under the network's
  weight and loop limits (see banners playbook).
- PDF: print and documents; PDF/X for print (see print basics).
- TIFF: a wrapper for raster data, used for print vendors and archival
  masters, never for social or web (see the cut-outs and masters
  framework) [S67].

Share figures change; recheck the caniuse page at each web hand-off.

## Resolution

- Design at 2x the display size for web raster images (a 600 px slot
  gets a 1200 px file); 3x only for small icons or logos in apps
  [judgment].
- Social: export at the placement's pixel size from `platform-specs`;
  never upscale, never let a platform downscale from a much larger file
  if it has a stated maximum.
- Print: see print basics (300 dpi at final size for most work).

## Colour profile

- Screen deliverables: sRGB with the profile embedded [S3]. v2 and v4
  sRGB profiles should not be mixed within one job [S3]; pick one
  per job and keep it.
- Strip other metadata (camera, GPS, edit history) from public files
  except the licence or provenance fields you intend to keep.

## Compression targets [judgment]

Targets are working numbers; hit the platform limit first, then these.
- Social feed JPEG: quality 82 to 88, chroma 4:2:0, under 1 MB.
- Web hero image: the page weight budgets are owned by the
  `web-developer` pack (its performance budget file): hero 100 KB on a
  landing page, 150 KB on a store page. Design to those numbers.
  AVIF 30 to 40% smaller than the WebP at equal visual quality
  [unverified].
- Logo and icon SVG: under 10 KB after cleaning.
- The page's largest image drives Largest Contentful Paint. Good is
  2.5 s or less at the 75th percentile; poor is above 4.0 s [S12]. A hero
  image over the web-developer pack's budget is the first suspect.
- Give the hero `width` and `height`, `fetchpriority="high"` and no
  lazy loading; lazy-load everything below the fold [judgment].

## Method

1. Export once from the source at the largest needed size.
2. Derive smaller sizes with a script, never by re-saving a JPEG.
3. Compress, then view at 100% on a phone. Done when no banding, haloed
   text edges or blocky skin tones show and size is inside target.

## Worked mini-example

Daleel hero, 1600 x 900. Export sRGB PNG master. Derive
`hero-home-1600.avif` at 62 KB, `hero-home-1600.webp` at 84 KB,
`hero-home-1600.jpg` at 98 KB, and 800 px variants of each. `<picture>`
order: avif, webp, jpg. LCP image preloaded.

## Failure modes

- Text rendered in a JPEG at quality under 75: ringing around letters.
  Use PNG or higher quality, or render text as live HTML.
- Re-compressing an already compressed file: generation loss.
- Embedding a CMYK JPEG on the web: colours shift. Convert to sRGB.

## If results are bad, check first

Colour looks dull on upload: the profile is missing or the file is
CMYK. Colour looks fine but the asset is soft: it was upscaled or
double compressed.

## Choosing

- JPEG: a photograph for social or email. Misfit: text over flat
  colour, which rings; use PNG.
- PNG: flat graphics and transparency. Misfit: a photo feed post over
  the size cap.
- WebP with a JPEG fallback: web hero images. Misfit: a social upload,
  which takes JPEG or PNG.
- AVIF: a web page with a fallback in place. Misfit: any upload to a
  social platform.
- SVG: logo and icon. Misfit: a photograph.
- TIFF: a print vendor or archive master. Misfit: web and social.
