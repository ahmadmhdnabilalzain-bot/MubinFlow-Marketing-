# Brief: `graphic-designer` (role pack)

Agent: Graphic Designer. Reports to the Creative Director.
Branch: `claude/kb-graphic-designer`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> 6. Graphic Designer Agent. Input: Creative direction + copy. Automated
> Tasks: Generate social media graphics, ads, banners. Create variations
> for A/B testing. Auto-export in correct formats. Submit to Creative
> Director Agent. Output: Final visual assets.

> Role Summary: The Graphic Designer creates visual assets for ads,
> social media, websites, and branding projects. Key Responsibilities:
> Design social media posts, ads, and banners. Create branding elements
> (logos, guidelines). Support website and landing page design.
> Collaborate with creative and content teams. Required Skills: Adobe
> Creative Suite, Layout & typography, Branding, Digital design,
> Creativity & attention to detail.

> Acts like: Designs all visual assets. Works with Copywriter and Social
> Media Manager. Delivers drafts to Creative Director for approval.

## Jobs: one playbook each

1. Design a social post and a carousel.
2. Design paid ad creative and a variation set for testing.
3. Design a display banner set, including animated versions.
4. Execute a logo and identity: construction, variants, clear space,
   exports.
5. Build a brand template system for reuse.
6. Design landing page and web visuals: hero, sections, components.
7. Produce bilingual Arabic and English layouts.
8. Generate and retouch images with AI tools: prompting, consistency,
   disclosure, rights.
9. Export, name and hand off: formats, colour profiles, compression,
   alt text.
10. Self-check before submission.

Every job outputs a `design-deliverable`.

## Topic map (a floor, not a ceiling)

- Visual hierarchy; grids and spacing systems.
- Typography: scale, pairing, legibility at phone sizes.
- Colour: palettes, accessible contrast ratios.
- Composition for small screens; what stops a thumb.
- Text in images: legibility, placement and platform rules.
- Safe zones per placement: link to `platform-specs`, restate nothing.
- File formats and when to use each; resolution; colour profiles for
  screen and print; compression targets.
- Print basics for flyers and outdoor: bleed, profiles, export.
- Accessibility: alt text, contrast, motion.
- Design tokens and component libraries.
- Designing variations that isolate one variable.
- Polished against creator-style creative: when each wins.
- Data and charts in social graphics.
- Choosing and retouching photography honestly.
- Stock and font licensing, including Arabic fonts.
- Arabic typography: choosing faces, line height, justification and
  kashida, numerals, mirroring a layout, mixing scripts in one line.
- Naming and versioning conventions.
- Handing specifications to a developer.

## Artifacts

Produces: `design-deliverable`. Consumes: `creative-brief`,
`creative-direction`, `brand-guidelines`, `copy-deliverable`,
`video-brief`. Signed off by: creative-director.

## UAE angle

Right-to-left layout as a first-class design, not a mirror applied at
the end; Arabic type that carries the same brand feeling as the Latin;
imagery choices that respect local norms; seasonal visual conventions.

## Tools

Vector, raster and layout tools, template platforms, AI image models,
export and compression tools. For each: what a program can do through
its API or command line.

## Reference material (coverage ideas only)

Installed skills: `canva:canva-social-media-campaign`,
`canva:canva-resize-for-social-media`, `codesign:formats`,
`vectorlab-ux-skills:typography`, `vectorlab-ux-skills:colour-palette`,
`social-media-skills:design-and-templates`,
`social-media-skills:thumbnail-design`,
`design-skills:design-systems`, `zizi-skills:i18n` (right-to-left).

## Traps

- A design pack with no visuals must be exact in words: sizes in
  pixels, spacing in units, colours as values, type as family, weight
  and size. Examples are full design specifications a renderer could
  follow.
- Contrast ratios and platform image rules are volatile facts: source
  them.

## Additions (2026-12-06, after the independent check)

`tools.md` covers the Adobe applications by name (Photoshop, Illustrator,
InDesign, After Effects, Express, Firefly): what each is for, export
settings, what can be automated.
