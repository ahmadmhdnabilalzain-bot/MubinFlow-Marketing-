ROLE: WORKER

# Brief: sector creative craft (three units)

Senior creative roles in Dubai are hired by sector. The creative
packs hold craft that works in any sector, and `industry-playbooks`
holds each sector's channels, rules and benchmarks. Missing is the
creative judgement per sector: how a property launch is shown, how
far luxury restrains itself, how a government voice sounds, how
hospitality is pictured, how a grocery brand wins at the shelf. Each
unit below adds that judgement to one pack, for the same five
sectors, so the three packs agree. Each unit is one worker on its own
branch.

## Shared rules

- Follow `docs/standards/knowledge-pack.md` and the shared rules at
  the top of `docs/briefs/wave-3.md` (reading the web is approved,
  use `curl -sL` through Bash; tag what cannot be read
  `[unverified]` with its URL; no paid calls; fictional clients
  only; British spelling; 80-character lines; files under about 300
  lines; no compliance, certification or regulator claims).
- **Rules are cited, never restated as law.** Advertising rules for
  property, food, alcohol, health and finance live in `compliance`
  (for example `real-estate-advertising.md`,
  `food-supplements-cosmetics.md`, `media-content-standards.md`) and
  in `industry-playbooks`. Your files say what the creative does
  about a rule and name the compliance file in plain text.
- **The five sectors and file names are fixed**, so the three packs
  match: `frameworks/sector-real-estate.md`, `sector-government.md`,
  `sector-luxury.md`, `sector-hospitality.md` and `sector-fmcg.md`,
  flat in `frameworks/` (corrected 2026-12-10: no sub-folder and no
  index file, because the validator wants one folder level and every
  file linked from `SKILL.md`).
- **Each sector file has these sections, in this order:** What the
  client buys (the business problem behind the brief); What great
  work looks like here (with two or three public, named campaigns or
  brands as reference, each with its source); The craft rules for
  this pack's discipline; Arabic and audience (who reads it, in
  which languages, and what changes); What goes wrong (failure
  patterns and how a reviewer spots them); Rules to check (pointers
  to compliance and industry-playbooks files, in plain text);
  Hand-offs (which other pack picks up what, by name).
- **One compact router entry.** `SKILL.md` links all five files in
  one entry that says to load the client's sector. Stay at 150 lines
  or fewer by tightening router wording; drop no target.
- A page that could not be opened is not a source: its URL goes
  inline next to the `[unverified]` tag.
- **Evals:** add `evals/<pack>/scenarios-sectors.md` with five
  scenarios (one per sector) and `evals/<pack>/rubric-sectors.md`
  with their rubric entries, on the pattern of the pack's existing
  scenario and rubric files. Fictional clients only.
- **Sources:** add every source to your pack's `sources.md` with the
  next free ids; a fact with no source is `[judgement]` or
  `[unverified]`.
- Cross-pack mentions are plain text ("see copywriter
  frameworks/sector-luxury.md"); shared packs are linked
  only from `SKILL.md` as `../<pack>/SKILL.md`.
- Pointer lines for other packs, compliance findings and anything
  left to measure go in your report, not into other packs' files.

Checks, all must pass:

```
pnpm install --frozen-lockfile
node tools/validate-pack.mjs skills/<pack>
node tools/check-lines.mjs
node tools/check-org.mjs
npm test
npm run gen
npm run gen:check
```

Commit the regenerated `agents/<pack>/` files with your work. Push
only to your branch; open no pull request. Time limit 120 minutes.
Report to the lead session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
send_message, and repeat it as your final message: head commit,
each check's result, files added, pointer lines, compliance findings
and what is left to measure.

## SC1: creative-director

Branch `claude/mb-sector-creative-director`. Pack
`skills/creative-director`.

The sector judgement a creative director brings to the brief, the
idea and the review. In each file cover at least:

- **Real estate:** off-plan launch versus ready stock; renders and
  the honest-picture rules (see `frameworks/honest-picture.md`:
  labelled impressions, real views and real travel times); lifestyle
  versus investor stories; the launch campaign system (teaser,
  launch, sales-gallery, hoarding, brochure, show-home film); the
  permit number on property ads as a creative constraint (cite
  compliance `real-estate-advertising.md`).
- **Government:** national and entity identity guidelines and how a
  campaign lives inside them; tone (formal, warm, never casual about
  the state); national days and occasions; images of leaders and
  national symbols (permission and protocol, cited); People of
  Determination wording; approval chains and how they shape a
  timeline.
- **Luxury:** restraint, negative space and pace; craftsmanship and
  heritage stories; never discount language; the Gulf luxury
  calendar (Ramadan, Eid, gifting, summer travel); creators and
  celebrities in luxury; how a mass-premium brand differs.
- **Hospitality:** hotels, restaurants and attractions; food and
  room imagery that sells a feeling; seasons (summer staycation,
  winter peak, Ramadan iftar and suhoor); family and adult venues;
  alcohol and nightlife rules as a constraint (cited).
- **FMCG:** distinctive brand assets and mental availability (see
  `frameworks/distinctive-assets.md`); shelf, pack and retail-media
  creative; Ramadan as the peak season; many-language audiences;
  sampling and in-store activation.

## SC2: copywriter

Branch `claude/mb-sector-copywriter`. Pack `skills/copywriter`.

The words for each sector: voice, claims, proof and Arabic. In each
file cover at least: the sector's voice range with short before and
after examples written for a fictional client; the claims that need
proof and the proof that works (point to
`frameworks/specificity-proof-claims.md` and
`frameworks/policy-safe-wording.md`); words to avoid and why; how
Arabic and English versions relate in this sector (transcreation,
register, which leads); and the formats the sector lives on (for
example property brochure and listing copy, government service and
awareness copy, luxury product and boutique copy, menus and room
descriptions, pack and shelf copy).

## SC3: graphic-designer

Branch `claude/mb-sector-graphic-designer`. Pack
`skills/graphic-designer`.

The visual craft for each sector. In each file cover at least:
layout, type and colour tendencies and when to break them; imagery
and photography direction (point to `frameworks/photo.md`); Arabic
and Latin pairing in this sector (point to `frameworks/arabic-type.md`
and `frameworks/type.md`); the formats the
sector lives on (property hoardings, brochures and listing images;
government identity systems and forms; luxury print, packaging and
boutique displays; hospitality menus and room imagery; FMCG packs,
shelf strips and retail-media banners, pointing to
`frameworks/packaging-and-finishing.md` and `frameworks/print.md`);
accessibility needs that weigh more in the sector (government
especially, see `frameworks/accessibility.md`).
