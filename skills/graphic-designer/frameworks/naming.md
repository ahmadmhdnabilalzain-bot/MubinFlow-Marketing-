# Naming and versioning

Verified: 2026-12-14

## When to use

Use for every file you export, share or archive. A file nobody can find
or a version nobody can identify is rework, and a file name that does
not join to its ad name breaks the spend report.

## The convention (one home)

The naming home is the measurement pack: see its naming conventions
file in [measurement](../../measurement/SKILL.md). The creative file
pattern is:

`<client>_<creative-id>_<format>_<ratio>_<language>_<version>.<ext>`

- client: the client code from the measurement client list (`sah`,
  `dal`, `rim`, `thw`).
- creative-id: `c` plus four digits from the running number in the
  creative log; one id per concept, a new version number per edit, a
  new id only for a new idea. Ad names carry the same id, so a spend
  report joins to the file.
- format: `img`, `vid`, `car`, `doc` (document), `ugc`, `rsa`, `story`.
- ratio: `1x1`, `4x5`, `9x16`, `16x9`.
- language: `en`, `ar`, `ur`, `hi`, `bi` (bilingual).
- version: `v1`, `v2`.

Example: `rim_c0201_car01_4x5_ar_v2.jpg`.

Two extensions for design work, flagged to the measurement owner:
- A slide or page number joins the format field without an
  underscore: `car01`, `car02`.
- A display banner puts its pixel size in the ratio field:
  `dal_c0420_vid_300x250_ar_v1.mp4`.

## Variants

Each variant of a test is a separate concept id, so every variant has
its own row in the ad report. Record the single variable and its value
per id in the variation matrix of the `design-deliverable`
(variations framework), for example `c0412` hook price absent (control)
and `c0413` hook price in headline.

## Rules

1. Lowercase ASCII only, including Arabic assets: the Arabic content
   lives in the file, the language code in the name.
2. Source files (PSD, AI, FIG, INDD) use
   `<client>_<creative-id>_<format>_src.<ext>`; exports derive from
   source.
3. Folder layout per client: `01-brief`, `02-source`, `03-exports`,
   `04-signed-off`, `05-archive`. Only the Creative Director moves
   files to `04-signed-off`.
4. Never overwrite a signed-off export: bump the version.
5. A changelog line per version in the `design-deliverable`: what
   changed, who asked.
6. Web files for developers use lowercase kebab-case with the density
   suffix: `hero-home-1600.webp`, `hero-home-1600@2x.webp`.
7. Keep source plus signed-off exports; archive drafts after the
   campaign closes. The client's authorised user decides deletions of
   client files; the managing director settles retention (4gi).

## Worked mini-example

Two variants of a story ad for Daleel: `dal_c0412_story_9x16_ar_v1.png`
(control) and `dal_c0413_story_9x16_ar_v1.png` (price in headline).
After the Director asks for a bigger logo, the control becomes
`dal_c0412_story_9x16_ar_v2.png`; v1 stays in `03-exports`.

## Failure modes

- "final_final2" names. Replace with versions plus changelog.
- Mixed-case or spaced names breaking CDN paths.
- The language code missing: Arabic and English files collide.
- A variant reusing the control's id: results merge.

## If results are bad, check first

Parse the folder with a script: split on underscore and check each
field against its list. A name that fails to parse will not join in a
report.

## Choosing

- A new client: assign the client code and start the creative log.
  Not free-typed names, which break the spend join.
- A new idea: a new creative id. An edit: the same id, the next
  version. Not "final2" or "new" in the name.
- A banner set: pixel size in the ratio field (as the file says). Not a
  ratio that hides the actual size.
- Archive: keep the source file and the exports with the same id.
- Near alternative: dates in names; they sort well but do not join to
  an ad name, so use them only in the archive folder name.

## Traps

- Spaces, capitals and Arabic characters in file names break some
  upload tools and servers; use lower case, no spaces.
- An id reused for a different idea after a client change; the spend
  report then joins to the wrong picture.
- Version number bumped for a change nobody wrote down; keep the
  changelog line.
