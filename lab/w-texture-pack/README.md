# w-texture-pack: procedural PBR materials (LEDGER 4oa)

Answers the HorizonX "PBR texture and material packs" family (18 rows
in `org/horizonx-catalogue/a.json`, kind `materials`). Everything here
is ours: noise, patterns and colours are written in
`tools/lib/texture/`, nothing is copied or traced from a rival, and no
model or photograph is used. Colour follows the fixed MubinFlow
palette (site tokens) where a material is tinted; natural materials
(sand, oak, stone) keep natural colour.

## What it makes

`node tools/texture-pack.mjs` builds 38 materials. Each has albedo,
normal (OpenGL), roughness, metalness, ao and a 16-bit height, at 1K
and 2K, tileable, plus one zip per size (maps, `LICENCE.txt` CC0 1.0,
`README.md`), a cover picture and a 12 second loop (sphere and plane,
orbiting light, sphere turning one tile per loop).

Families: stone (5), marble (2), sand (2), terrazzo (2), concrete (2),
plaster (2), metal (6), glass (2), composite (1), fabric (4), wood (3),
leather (2), tile (4), organic (1). `--list` prints them.

## Checks built into the tool

- Edge seam score per map and size (`seam.mjs`): step across the wrap
  against the steps beside it. Limit 2.4; the worst real value over
  all 76 map sets (456 maps) was 2.22 (walnut normal, 1K); most are
  near 1.
- A stricter test, `texture-pack.test.mjs`: every recipe gives the
  same values one tile over, in u and in v (this found two real bugs
  while the library was written).
- Map completeness, bit depth and pixel counts; 1K is the 2K shrunk;
  same seed, same bytes; zip holds six maps, licence and README.

## Files here

- `covers/*.webp` cover pictures (sphere and plane), 1024 by 512.
- `contact-sheet.webp` all 38 covers on one sheet (checked by eye).
- `manifest.json`, `maps-sha256.txt`: sha256 and size of every map, zip,
  cover and loop; seam scores. The maps and zips are not in git.
- `run-log.txt`: the live run of 17 Dec 2026 (38 materials, 4 workers,
  4 min 6 s, 14 min 48 s of CPU): seam, sizes per material.
- `loops/*.mp4` 12 second loops (10 MB in all, 512 by 256, 15 fps) are
  kept out of git with the maps; their sha256 is in the manifest.

## Re-making it

`node tools/texture-pack.mjs [--out dir] [--only id,id] [--jobs 4]
[--sizes 1024,2048] [--no-previews]`. The same code and Node gives the
same bytes, so `maps-sha256.txt` can be re-checked after a rebuild. Maps go
to the system temp directory unless `--out` says otherwise.

## Known limits

- Procedural, not scanned: close to a photo only up to a point. The
  best of them (marbles, terrazzo, tiles, brushed metals, hammered
  copper, planks) read well; microcement, glass frost and velvet are
  quiet by nature.
- The mashrabiya screen bakes its openings dark; there is no alpha map.
- Height is not tuned for tessellated displacement above about 2 cm.
- Previews are a plain GGX and sky renderer, not path traced.
