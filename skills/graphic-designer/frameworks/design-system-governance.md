# Design systems that scale: governance, versions and adoption

Verified: 2026-12-10

## When to use

Use after the tokens and components exist (`tokens.md`,
`build-a-modular-kit.md`, `template-system.md`) and the question is how
they stay true across assets, people, agents and months. A one-off
asset needs a palette sheet, not governance. The web-developer pack
owns the coded design system of a site; this file owns the visual
system the designer keeps and hands over.

## The three layers of a system

1. Foundations: tokens (colour, type, space, radius, motion) in three
   tiers (primitive, semantic, component) (`tokens.md`).
2. Components and templates: parts with variants and states; templates
   that combine them for a placement (social frame, ad, banner, slide,
   email block, landing section).
3. Rules and examples: when to use each, when not, with good and bad
   pictures, and the Arabic version beside each.
A system without layer 3 is a pile of files; the next person
re-invents.

## Build order [judgment]

1. Audit the last 30 live assets of the client. List every colour,
   type style and spacing step in use. Done when counts are written.
2. Collapse: target 8 to 12 colours, 2 type families (one Latin, one
   Arabic, matched in weight), 6 to 8 type styles, 6 to 9 spacing steps.
3. Name by role, not value (`colour.text.muted`).
4. Build the 12 to 20 core components (`tokens.md`), each with
   variants and states, in English and Arabic.
5. Build templates for the 5 placements the client uses most.
6. Pilot on two real jobs before announcing. Done when a second agent
   makes an on-brand asset from the kit alone.

## Governance: who may change what

- Owner: the Creative Director signs a change to foundations or a new
  component; the designer proposes and documents.
- A change request has: the problem seen (asset, date), what the
  system cannot do, the proposal drawn in both languages, the effect
  on existing assets, and the contrast check.
- Versions: major (breaks assets: a new brand colour, a new type
  family), minor (new component or variant), patch (a fix). Use a
  changelog with date, version, what and why; keep the old version
  for one cycle for live campaigns [judgment].
- Deprecation: mark, give a replacement, set a date, remove after the
  date; never silent.
- Branches and drafts: work on a copy; publish when signed. Tools
  support this: Figma variables hold modes and aliases on all plans;
  publishing them to a team library and Dev Mode need a paid plan:
  Professional, Education, Organization, Government or Enterprise
  [S101][S103]. Plan names change; check the client's plan page.
  Dev Mode gives developers the inspected properties and version
  comparison.
- Seasonal skins (Ramadan, Eid, National Day) change the semantic
  layer only (`tokens.md`); they expire on a date written in the
  system.

## Adoption and health checks

- Detach rate: how many components in recent work are detached or
  overridden; above about 10 per cent means the library is missing a
  need [judgment]. Ask why, then add or fix.
- Hard-coded values: scan exports for colours and sizes not in tokens;
  a script can check a JSON or CSS export against the token file
  (`tools.md`, batch pattern).
- Index: one page at the root: what is here, how to start, who to ask.
- Training: a written walk-through for each new person or agent, with
  one exercise; track the first asset's rework.
- Review at the next order: unused components out, near-duplicates merged,
  contrast re-measured, Arabic re-checked by OCR read-back, the
  shaping check and the reader panel.

## Canva and Figma: what each holds

- Canva brand kit and brand templates: good for non-designers on social
  and ads; limits: no real variables, Arabic shaping needs checking
  in each export (`tools.md`).
- Figma: components with variants, variables and modes (light, dark,
  Arabic), library publishing.
- JSON tokens: the source of truth outside either tool, so a developer
  and the `brand_kit` build read the same file.
- The app gives the agent `brand_kit` (a built kit from signed
  guidelines) and not Figma or Canva; the agent writes the system
  specification and the change log; the client builds in its own
  tool when needed.

## Worked example (Tharwa Advisory)

Audit finds 19 colours and five greys in 30 posts. Collapse to nine
colours, one Latin and one Arabic family, seven type styles. A request
arrives for a gold accent for a seasonal series: classed as a minor
version 1.3, added to the seasonal skin with an end date, contrast on
cream measured at 3.1:1 so it is fill only and never text. Changelog
row written; the Director signs.

## Failure modes

- Tokens named by value; twelve greys.
- A library that only has English components.
- Changes made in a file and never in the library.
- No expiry on seasonal skins.
- Governance by committee: one owner, one sign-off.

## If results are bad, check first

Look at the three newest assets: do they use the library? If not, ask
the person what they could not find or build.

## Choosing

- A one-off asset: a palette sheet. Not governance.
- One owner, one office: a short changelog and a quarterly sample.
  Near alternative: no review; it costs drift, found late.
- Several offices or agents: named owner, version numbers, an adoption
  count, a review date. Not a shared folder with no owner.
- A change to a locked part: through the owner with a written reason.
  Not an office-level fix.
- Low adoption: find why people left (field limits, missing layouts).
  Not a stricter lock alone.

## Traps

- Versions with no date: nobody knows which is live.
- Components without the Arabic beside them; the next person flips.
- Adoption counted from files shown to you, not a random sample.
