# w-hx-a: HorizonX /explore, first half

Rows: `org/horizonx-catalogue/a.json` (2371). List: `explore-a.txt`
(the first 2371 of the 4741 sorted English /explore URLs in
`explore-sorted.txt`; part b starts at `low-wind-ambience-loop`).

## Findings the lead needs
- The brief's "748 /explore items" is the default map's cap of 1000
  URLs. With `--limit 5000` the map returns 4741 /explore items and
  still stops at the cap, so more exist. The sitemap snapshot for part
  c should be taken with a higher limit, or by crawl, and may be bigger.
- Every item in part a is a sound: 100 percent, "Assets / Sounds".
  Row `url` is the site path (`/explore/<slug>`), not the full address,
  so JSON lines stay under 80 characters. Part c's test should match
  on path.
- Captures: a full page capture is about 8 MB, so 2371 are not sensible
  and add nothing, since every sound page is one template. Four full
  captures (one per sub-kind) plus every preview mp3 and cover are
  held; all 2371 pages were read. Paths are derived, not stored:
  `shots/items/<slug>/preview-v1.mp3` and `cover-v1.webp`; page
  captures in `shots/capture/<slug>/`.

## Counts
| kind | rows |
|---|---|
| effect (sfx, game, combat, monster, magic, inventory, shop) | 1330 |
| voice (character lines) | 570 |
| ui (clicks, UI sounds, switches) | 390 |
| ambience loops | 48 |
| music (jingles) | 33 |

Licence: 516 CC0 1.0, 1855 commercial licence with membership. Price:
all 2371 paid (membership), 1861 marked premium download. Format:
2357 WAV + MP3, 14 WAV only. Length 0.007 s to 20 s, median 1.3 s.
Held: 2371 (generation only, see below); gap rows: 0.

## What the page does
Static page with a waveform stage, specs table, licence box, tags,
collections, FAQ, related items. Nothing autoplays; click or Space
plays the preview, again stops it; hover and drag do nothing seen
(`probe.cjs`). Download needs a membership.

## "ours"
Each row points to what we hold: sound effects, ambience (`loop`) and
loudness measuring (`eleven-sound.ts`, `loudness.ts`), voices
(`eleven-speak.ts`, `eleven-voice.ts`), music (`eleven-music.ts`).
Those make a sound to order. We hold no ready library of them, so
every row also carries `lacks`.

## Strongest things we lack, and the unit that closes each
1. A ready catalogue of thousands of named, tagged sounds: a library
   unit that generates, checks and files a set per category.
2. A download pack (WAV + MP3 + LICENSE + README): a packaging unit.
3. A waveform preview page with play on click and Space: a web
   component unit (the repo has video audiograms only, `audiogram.ts`).
4. Character voice sets by emotion with numbered takes (laugh, hurt,
   upset ...): a voice-set unit with a take grid.
5. Seamless ambience loops, proven loopable: a loop-check unit.
6. Retro 8-bit and chiptune sets: a synthesis unit (not text-to-sound).
7. UI sound families (click, switch, error, notification) in numbered
   variants: a UI-kit sound unit.
8. Per-item licence and source file bundled with each sound: a
   provenance unit.
9. Per-sound cover art and SEO page, tags and collections: a page
   generator unit.
10. Game audio sets (combat, inventory, shop, gore, monsters, magic):
    a game-asset unit with category prompts and loudness checks.
