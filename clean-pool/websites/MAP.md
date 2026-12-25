# Websites: the map. Find your need, open that one file

A row names a folder and its pages: `blacklist/` colour is
`blacklist/colour.md`. A new page: one matter, said in its first line, at most
150 lines, and its name added to its folder's row. A folder shown with no
names has no page yet.

- what a great site does; the top rules (R):
  `standard/` cases-share rules
- what is banned (B, C), by subject:
  `blacklist/` 3d arabic broken colour components drawn first-screen hosting
  index layout money movement phone pictures process speed surface tools type
  whole-page words
- one site studied; which to open:
  `cases/` finder and `cases/*.md`, one a site
- idea, story, first screen, pages:
  `concept/` brief concepts frame grid-and-tools hurry idea index
  live-or-prepared missing no-case pictures proof story type
- layout, type, scroll, film, Arabic, phone, a form (`build/enquire.md`):
  `build/` arabic base clip-mask enquire film frame index phone reduced-motion
  review scroll-scene states type walk-in
- what a movement feels like:
  `motion/` at-rest by-hand camera canvas choose drag index letters library
  lists numbers page-changes panels product-states react scroll-driven springs
  svg three-and-film vector-and-timelines words
- live 3D: light, materials, models, shaders:
  `3d/` model
- films, stills, models made in advance:
  `blender/` camera clear-ground export faults from-photo index look not-yet
  photo-test place render run studio tracing turned when
- Nano Banana 3: prompts, edits, people:
  `pictures/` before-you-pay client-photos edits faults index layers left-out
  light-lens our-road people phone products-places prompt references sizes
  styles words-in-pictures worked-1 worked-2
- copywriting, English and Arabic:
  `words/` arabic beside-pictures buttons-forms case-words first-screen index
  length machine-marks machine-marks-arabic one-thing product-pages sections
  small-print voice worked-1 worked-2
- tools, libraries, ready materials:
  `kit/`
- loading, caching, streaming:
  `speed/` first-content heavy-pages hosts index measured not-yet settings
- headers, data safety, payments:
  `security/` backups checking cookies dependencies domain-mail errors forms
  forms-code headers hosts index keys payments personal-data sign-in
  third-party uploads
- the client's PDF and the hand-over:
  `hosting/` companies index look make

Deeper pages (start at an index):

- `kit/materials/index.md`
- `kit/materials/cursors.md`
- `kit/materials/devices.md`
- `kit/materials/icons.md`
- `kit/materials/library.md`
- `kit/materials/light.md`
- `kit/materials/missing.md`
- `kit/materials/models.md`
- `kit/materials/scene.md`
- `kit/materials/sounds.md`
- `kit/materials/textures.md`
- `kit/materials/type.md`

## Filing what you tried (your own pages)

Merge the branch `claude/w-clean-pool-entry` first. Write what you ran and
what you saw in a file outside the pool, commit it (the commit carries your
`Claude-Session` line) on its own, never inside a merge commit (it is then
refused: "names no commit"). Then run, and commit `clean-pool/entries.json`:

```
node tools/clean-pool-entry.mjs add <page> --writer <session> --tried <file>
```

Filled, for one page:

```
node tools/clean-pool-entry.mjs add clean-pool/websites/3d/model.md \
  --writer session_013JoX2cvSqbjkouBDFxWoxZ \
  --tried docs/verification/clean-pool/how-to-sources.md
```

## Who opens what (the door reads this table)

Before it starts, a seat is given what its row names, in that order, whole,
and `cases/finder.md`. `x/` is every page in the folder. A folder enters a
row only once it has a page: an empty one stops the step.

| family | folders |
|---|---|
| concept | concept/, standard/, blacklist/, motion/ |
| design | concept/, standard/, blacklist/, motion/, pictures/, words/ |
| motion | motion/, standard/, blacklist/, concept/ |
| build | build/, motion/, standard/, blacklist/, concept/, 3d/, speed/ |
