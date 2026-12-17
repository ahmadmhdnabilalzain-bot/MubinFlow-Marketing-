# w-hx-a: HorizonX sounds (all of sitemap-products-sounds.xml)

Rows: `org/horizonx-catalogue/a.json` (4853). List:
`sitemap-sounds.txt` (same as `explore-a.txt`).

## Findings the lead needs
- Scope re-cut by the lead: all of `sitemap-products-sounds.xml`, 4853
  URLs (`sitemap-sounds.txt`, also `explore-a.txt`). All are sounds.
- Row `url` is the site path (`/explore/<slug>`), not the full address,
  so JSON lines stay under 80 characters. Part c's test should match
  on path.
- Captures: a full page capture is about 8 MB and every sound page is
  one template, so four are held (effect, jingle, voice, ambience) in
  `shots/capture/<slug>/`. All 4853 pages were read; all 4853 previews
  (mp3) and covers (webp) are held in `shots/items/<slug>/` (the file
  version in the name varies: preview-v1, -v3).
- Each row's `heard` is measured by `measure.mjs` with ffmpeg: length,
  integrated loudness (LUFS, only for clips of 0.4 s or more), peak,
  rms and a plain character (dark, mid, bright by energy above 4 kHz).
  4 previews are not decodable audio (1.7 KB files, 0.05 s): recorded
  `heard.unreadable`, with the page's own length.

## Counts
| kind | rows |
|---|---|
| effect (sfx, game, combat, monster, magic, inventory, shop) | 2905 |
| voice (character lines) | 911 |
| ui (clicks, UI sounds, switches) | 838 |
| ambience loops | 100 |
| music (jingles) | 99 |

Licence: 1346 CC0 1.0, 3507 commercial licence with membership. Price:
all 4853 paid (membership), 3517 marked premium download. Format:
4829 WAV + MP3, 24 WAV only. Length 0.05 s to 20 s, median 1.36 s.
Loudness (4210 clips long enough): -36.4 to -3.4 LUFS, median -22.1,
so the set is not normalised; 42 peak at or above -0.1 dB.
Character: 2740 bright, 1824 mid, 285 dark. Held: 4853 (generation
only, see below); gap rows: 0.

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
