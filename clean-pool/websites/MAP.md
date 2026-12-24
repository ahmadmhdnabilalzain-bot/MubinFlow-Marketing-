# Websites: the map. Find your need, open that one file

A row names a folder and its pages: `blacklist/` colour is
`blacklist/colour.md`. A new page: one matter, said in its first line, at most
150 lines, and its name added to its folder's row.

| I need | open |
|---|---|
| what a great site does; the top rules (R) | `standard/` cases-share rules |
| what is banned (B, C), by subject | `blacklist/` 3d arabic broken colour |
| (more) | `blacklist/` components drawn first-screen index layout money |
| (more) | `blacklist/` movement phone pictures process speed surface tools |
| (more) | `blacklist/` type whole-page words |
| one site; which to open | `cases/` finder and `cases/*.md`, one a site |
| idea, story, first screen, pages | `concept/` brief concepts grid-and-tools |
| (more) | `concept/` idea index live-or-prepared missing no-case pictures |
| (more) | `concept/` story frame hurry proof type |
| layout, type, scroll, film, Arabic, phone | `build/` arabic base clip-mask |
| (more) | `build/` enquire film index phone reduced-motion scroll-scene |
| (more) | `build/` states type walk-in frame review |
| what a movement feels like | `motion/` arrival by-hand camera index pointer |
| (more) | `motion/` words at-rest |
| live 3D: light, materials, models, shaders | `3d/` model |
| films, stills, models made in advance | `blender/` |
| Nano Banana 3: prompts, edits, people | `pictures/` client-photos |
| copywriting, English and Arabic | `words/` |
| tools, libraries, ready materials | `kit/` |
| loading, caching, streaming | `speed/` first-content |
| headers, forms, data, payments | `security/` |
| the client's PDF and the hand-over | `hosting/` |

Ready materials (start at the first):

- `kit/materials/index.md`
- `kit/materials/library.md`
- `kit/materials/scene.md`
- `kit/materials/light.md`
- `kit/materials/textures.md`
- `kit/materials/models.md`
- `kit/materials/devices.md`
- `kit/materials/type.md`
- `kit/materials/icons.md`
- `kit/materials/cursors.md`
- `kit/materials/sounds.md`
- `kit/materials/missing.md`

## Filing what you tried (your own pages)

Merge the branch `claude/w-clean-pool-entry` first. Write what you ran and
what you saw in a file outside the pool, commit it (the commit carries your
`Claude-Session` line), then run, and commit `clean-pool/entries.json`:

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

Before it starts, a seat is given every `.md` file of its folders, whole, and
`cases/finder.md`. A folder with no file yet gives nothing.

| family | folders |
|---|---|
| concept | standard, blacklist, concept, motion |
| design | standard, blacklist, concept, motion, pictures, words |
| motion | standard, blacklist, concept, motion |
| build | standard, blacklist, concept, build, motion, 3d, speed |
