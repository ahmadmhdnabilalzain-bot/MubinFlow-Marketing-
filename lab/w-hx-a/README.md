# w-hx-a: HorizonX sounds and first-half non-sound /explore items

Rows: `org/horizonx-catalogue/a.json` (5599): every sound URL of
`sitemap-sounds.txt` (4853) and the 746 non-sound items of the first
half of the sorted /explore list (`nonsound-list.txt`: /explore, six
category pages, 739 items, up to `low-dwarf-upset-04-voice`).
Lists: `shots.sha256` (item media) and `captures-1..10.sha256` (page
captures), all in the private references repository.

## Findings the lead needs
- Row `url` is the site path (`/explore/<slug>`), not the full address,
  so JSON lines stay under 80 characters.
- The public page never runs the item. Each item shows recorded media
  only: a cover, gallery images and (for 159 of 746 non-sounds) a muted
  looping preview video of 2.5 to 19 s (median 6 s). Source, live
  hover, click and drag behaviour sit behind membership, so those rows
  say so; what moves is what the loop shows. The sampled code page
  (funnel chart, probe2) autoplays its loop and pauses it out of view.
- Held on disk (private): every cover, gallery image, preview video
  (306 clips, 456 MB) and 45 glTF models for the non-sounds; for sounds
  the preview mp3 and cover, measured with ffmpeg (`heard`: length,
  LUFS for clips of 0.4 s or more, peak, rms, dark/mid/bright).
  Full page captures (desktop, phone, scroll video) for 744 of the 746
  non-sound pages and 4 sound pages, in `shots/capture/<slug>/`. Two
  were refused by the capture tool ("the page is heavier than a look
  may load"): `/explore` and `/explore/category/code`; recorded as
  not seen with that reason, not worked round.
- Family comes from the page's own Category and Subcategory (shader
  from the slug). 3D models, videos, imagery, illustrations and
  3D environments have no brief family: `other`, `kind` says which.
- Sounds (4853): 2 held per page (preview, cover), measured; 4
  previews are not decodable audio. Loudness not normalised on the
  source (-36 to -3 LUFS, median -22). 1346 CC0, 3507 commercial.
- No sign-in used, no bot check met.

## Counts (non-sounds 746; sounds 4853 in README of the earlier run)
sound 2410 (effect 1373, voice 568, ui 388, ambience 48, music 33),
other 282 (3D models 228, imagery 21, videos 9, 3D environments 16,
illustrations 1, index and category pages 7), component 113, shader
105, game-asset 66, template 54, section 27, ui-kit 25, dashboard 25,
design-system 17, texture 18, icon 8, logo 6.
Licence: sounds 507 CC0, the rest commercial with membership; 228 3D
models CC0 1.0; code and design items commercial licence with
membership; 6 icon sets MIT. Price: every item paid (membership).
Held: every row has holders of ours (generation or know-how);
no row is a plain gap, each carries `lacks`.

## Strongest things we lack, and the unit that closes each
1. A browsable catalogue of ready items with preview loop, cover,
   specs and download pack for every family: a catalogue unit.
2. 105 named WebGL shader components (React + TypeScript + WebGL2,
   sky, aurora, shell, lagoon ...): a shader-library unit that
   builds, loops and checks each.
3. 228 CC0 glTF 3D models with PBR textures, side and back views:
   a 3D-asset unit (Blender engine to glTF, texture bake, licence).
4. 113 documented React components in light and dark with a semantic
   data table and reduced-motion behaviour: a component-library unit.
5. Design systems and templates sold as kits with setup guides for
   people and AI coding agents: a kit-packaging unit.
6. 12-second loop videos of every item (card and detail cut): a loop
   render unit on the motion tools.
7. PBR texture and material packs (18 here): a texture unit.
8. Icon sets with licence files and 3D environments (skies, coasts,
   landscapes): an icon unit and an environment unit.
9. Game UI kits and weapon, prop, vehicle sets: a game-asset unit.
10. Thousands of sounds as WAV + MP3 packs with licence and README,
    a waveform page, loudness not normalised on the source (-36 to
    -3 LUFS): a sound-pack unit with our loudness check.
