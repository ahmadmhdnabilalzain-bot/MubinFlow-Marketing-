# Verification note: sound-designer

Pack `skills/sound-designer/`, evals `evals/sound-designer/`. Branch
`claude/pack-sound-designer`. Part K4 of
`docs/briefs/p-roster-eight-agents.md`.

## What was built

- `SKILL.md` router; 13 playbooks; 10 frameworks; one template
  (`sound-pass`); three examples (two `sound-pass` examples on Rimal
  Roastery and Daleel Home Care, one set of worked decisions); two
  checklists; `uae.md`; `tools.md`; `sources.md` with 16 sources.
- Evals: 11 scenarios and a rubric.

## Coverage map

- A voice for a brand: `playbooks/cast-a-brand-voice.md`,
  `frameworks/speech-models-and-settings.md`.
- Gulf and standard Arabic: `frameworks/gulf-and-standard-arabic.md`,
  `playbooks/spoken-arabic.md`.
- Pace and breath: `frameworks/pace-and-breath.md`,
  `playbooks/direct-a-voice-take.md`.
- Effects to picture: `playbooks/effects-to-picture.md`,
  `frameworks/effects-vocabulary.md`.
- Choosing, licensing and making music:
  `playbooks/music-for-the-piece.md`,
  `frameworks/music-and-licensing.md`.
- The editor's beat grid: `playbooks/work-to-the-beat-grid.md`,
  `frameworks/beat-grid-and-sync.md`.
- The mix, loudness and peak by platform, phone sound:
  `playbooks/mix-the-piece.md`, `frameworks/levels-ducking-and-bands.md`,
  `frameworks/phone-playback.md`.
- Silence and films watched with the sound off:
  `playbooks/sound-off-and-silence.md`.
- Rights in voices, music and fashionable sounds:
  `frameworks/sound-rights-and-consent.md`,
  `playbooks/trending-sound-request.md`.
- The `sound-pass`: `templates/sound-pass.md` and two examples.

## Checks

`node tools/check-lines.mjs` passes. `node tools/validate-pack.mjs` was
run against a copy of the repository whose `org/` data had a row for the
pack and the three new artifacts; every check passed there. Against the
current `org/`, the pack is unknown until part R merges.

## What remains

- Part R must add the `sound-designer` row to `org/packs.json` and the
  `sound-pass` artifact with its consumers.
- Examples show measured values for a fictional client; no sound in
  this pack has been heard by a person.

## Mastery build (2026-12-10)

Brief units: `dub-an-arabic-film` (1); `radio-and-audio-spot`,
`brand-sound-system` and `spatial-and-delivery-formats` (1.5).

- Dub an Arabic film: `playbooks/dub-an-arabic-film.md`.
- Radio and audio spot, Spotify and Anghami specs:
  `playbooks/radio-and-audio-spot.md`.
- Brand sound and sonic logo: `playbooks/brand-sound-system.md`.
- Spatial mixes and delivery: `frameworks/spatial-and-delivery-formats.md`.
- Evals: scenarios 17 to 19 and rubric entries; sources S17 to S21.

To measure in the first real job: lip-sync tolerance and the speed
limit in a dub; word counts per second for Gulf Arabic radio; the
five-candidate sonic-logo test on phone, mono and low level; Gulf
station file and loudness rules; the Anghami limits beyond length.
Sources S17, S20 and S21 were read in full on 2026-12-10; S18 was read
as a search excerpt and S19 as a snippet only (its host refused
automated access). Gulf radio station rules were not found.
