# Naming and versioning

## When to use

Use for every file you export, share or archive. A file nobody can find
or a version nobody can identify is rework.

## The convention

Pattern, lowercase, ASCII only, no spaces:

`<client>_<campaign>_<asset>_<variable-value>_<size>_<lang>_v<n>.<ext>`

- client: short slug (`rimal`, `sahaab`, `daleel`, `tharwa`).
- campaign: kebab-case slug (`ramadan-2027`).
- asset: `feed`, `story`, `carousel-01` (two digits), `banner`,
  `hero`, `logo`, `icon`.
- variable-value: the variant tag (`hook-price-b`) or `base`.
- size: pixels `1080x1350` or ratio `4x5` for sets.
- lang: `en`, `ar`, `bi`.
- version: integer, starts at 1. Rounds after Creative Director
  feedback add one. `final` is never used as a name.

Example: `rimal_ramadan-2027_carousel-01_base_1080x1350_ar_v2.jpg`.

## Rules

1. ASCII only in file names, including Arabic assets; the Arabic
   content lives in the file, not its name. Non-ASCII breaks some
   upload tools and servers [judgment].
2. Source files (PSD, AI, FIG, INDD) keep the same slug without the
   size and language: `rimal_ramadan-2027_carousel.fig`. Exports
   derive from source.
3. Folder layout per client: `01-brief`, `02-source`, `03-exports`,
   `04-approved`, `05-archive`. Only the Creative Director moves files
   to `04-approved`.
4. Never overwrite an approved export: bump the version.
5. A changelog line per version in the `design-deliverable`: what
   changed, who asked.
6. Web files for developers follow lowercase kebab-case with the
   density suffix `@2x` where used: `hero-home-1600.webp`,
   `hero-home-1600@2x.webp`.
7. Retention: keep source plus approved exports; archive drafts after
   the campaign closes. Do not delete client files; the owner decides
   deletions (see `LEDGER.md` rules for the agency).

## Worked mini-example

Two variants of a story ad for Daleel: `daleel_summer-ac_story_hook-
price-a_1080x1920_ar_v1.mp4` is wrong (line break); the correct name is
`daleel_summer-ac_story_hook-price-a_1080x1920_ar_v1.png`. After the
Director asks for a bigger logo, the new file is `..._v2.png`; the v1
stays in `03-exports`.

## Failure modes

- "final_final2" names. Replace with versions plus changelog.
- Mixed-case or spaced names breaking CDN paths.
- The language tag missing: Arabic and English files collide.

## If results are bad, check first

Search the folder for the filename pattern. If an asset cannot be found
in 30 seconds by variable and size, the naming has failed.
