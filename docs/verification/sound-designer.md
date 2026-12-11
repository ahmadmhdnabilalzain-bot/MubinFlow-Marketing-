# Verification note: sound-designer

Pack `skills/sound-designer/`, evals `evals/sound-designer/`. Branch
`claude/pack-sound-designer`. Part K4 of
`docs/briefs/p-roster-eight-agents.md`.

## What was built

- `SKILL.md` router; 22 playbooks; 13 frameworks; one template
  (`sound-pass`); three examples (two `sound-pass` examples on Rimal
  Roastery and Daleel Home Care, one set of worked decisions); three
  checklists; `uae.md`; `tools.md`; `sources.md` with 33 sources.
- Evals: scenarios and a rubric, plus the bar set (`scenarios-bar.md`,
  `rubric-bar.md`, `questions-bar.md`).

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


## Round 58 finishing pass (2026-12-11)

- Router: every file in the pack is linked from `SKILL.md` and no link
  is dead (`validate-pack` router and links pass). No file was removed;
  no newer file covers another.
- Sources: all 33 are cited by a remaining file; none removed.
- Matrix: `docs/standards/skill-matrix-sound-designer.md` is version 3,
  with a "Taught in" field on each of the 19 rows. States are
  unchanged: teaching is not proof.
- Checks: `node tools/validate-pack.mjs skills/sound-designer` passes
  (46 files, 33 sources); line length and tool tests are run with the
  round. All content here was checked by automated readers; nothing in
  this pack has been heard.
- Person-checks left in the pack (findings, not rewritten):
  `SKILL.md` lines 31 and 65 (phone and earphone listen, final listen
  are a person's); `tools.md` 80; `checklists/voice-session-brief.md`
  33; `playbooks/repair-dialogue.md` 49 and 67;
  `playbooks/make-the-sound-pass.md` 70; `playbooks/radio-and-audio-spot.md`
  90; `playbooks/stems-and-hand-off.md` 34; `examples/worked-decisions.md`
  33. Review also lists the Arabic voice attestation in
  `playbooks/native-listener-test.md`.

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
