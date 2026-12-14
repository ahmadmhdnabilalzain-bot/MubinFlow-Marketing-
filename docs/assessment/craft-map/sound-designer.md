# Craft map: Sound designer

Unit M4, brief docs/briefs/u-craft-map.md. Role: voice, music, effects,
mix and delivery of sound for UAE films, audio spots and pictures;
Arabic and Gulf voice direction; rights for voice and music. The
agency's sound tools are ElevenLabs (LEDGER), the host sound engine and
FFmpeg; a person's DAW is a hand-over route. Packs read: sound-designer
plus the shared packs its agent.md lists (blender, compliance,
document-shapes, ecommerce, elevenlabs, measurement, media-generation,
platform-specs, taste, uae-market, video-editing, video-production).
Held means a file teaches it, not that it meets the bar of LEDGER 4gt.

## Counts

- Topics: 75. Held: 42. Thin: 26. Missing: 7.
- Held = a pack file teaches it to working depth. Thin = a file
  touches it but lacks the named depth. Missing = no file.

## Sources the map is built from

- Sound Design (Sonnenschein) and Audio Post Production for TV and
-  Film (Holman): dialogue, effects, music, mix topics.
- Mixing Audio (Izhaki) and Mastering Audio (Katz): EQ, dynamics,
-  space, loudness chapters.
- The Foley Grail (Ament) and the ADR practice notes in Sound for
-  Film and Television (Lyver and Wadsworth).
- Avid Pro Tools certification outlines (User, Operator, Expert),
-  Reaper user guide, DaVinci Resolve Fairlight manual: topic lists.
- ITU-R BS.1770, EBU R128, ATSC A/85, AES streaming loudness
-  recommendations; Dolby Atmos Renderer guide; DCI audio chapters.
- ElevenLabs documentation (speech, music, effects, dubbing, voice
-  design); FFmpeg audio filter documentation.
- Arabic phonetics and dialect references used by Gulf voice casting;
-  UAE rights bodies' published tariffs and rules.
- Senior sound designer and re-recording mixer job descriptions.
- Cannes Lions Film Craft sound and music criteria; MPSE categories.

## Craft tree and status

### Foundations

**Hearing**

- T01 Psychoacoustics, masking, equal loudness: THIN.
  video-editing/mixing-and-loudness.md; no masking or equal-loudness method.
- T02 Frequency bands and what each carries: HELD.
  sound-designer/frameworks/levels-ducking-and-bands.md.
- T03 Phase, polarity and mono compatibility: THIN.
  video-editing/diagnosis-sound.md (mono collapse), sound-finishing.md; no
  phase-alignment method.
- T04 Listening environments: phone, earbud, car, TV, cinema: HELD.
  sound-designer/frameworks/phone-playback.md, trailer-and-theatrical-sound.md.
- T05 Hearing accessibility and audio description: HELD.
  video-production/accessibility.md; no audio-description writing or mixing
  method.
  Filled in unit H7:
  skills/sound-designer/library/hearing-accessibility/audio-description.md
  (gap fit script run; no real voice or player).
**Signal**

- T06 Gain staging, headroom, true peak: HELD.
  video-editing/mixing-and-loudness.md, sound-designer/scripts/peak-ledger.mjs.
- T07 Sample rate, bit depth, dither: HELD. video-editing/sound-finishing.md.
- T08 Loudness: LUFS, LRA, true peak, per platform: HELD.
  video-editing/loudness-standards.md,
  sound-designer/frameworks/levels-ducking-and-bands.md.
### Voice

**Speech**

- T09 Casting a brand voice: HELD.
  sound-designer/playbooks/cast-a-brand-voice.md,
  frameworks/gulf-voice-shortlist.md.
- T10 Directing a voice take and performance: HELD.
  playbooks/direct-a-voice-take.md, checklists/voice-session-brief.md.
- T11 Speech models, settings and prompting: HELD.
  frameworks/speech-models-and-settings.md, elevenlabs/voice-settings.md,
  prompting-and-audio-tags.md.
- T12 Pace, breath and pause: HELD. frameworks/pace-and-breath.md.
- T13 Gulf and Standard Arabic delivery: HELD.
  frameworks/gulf-and-standard-arabic.md, playbooks/spoken-arabic.md.
- T14 Pronunciation, diacritics, numerals and names: HELD.
  elevenlabs/normalisation-and-pronunciation.md, arabic-and-gulf.md.
- T15 Voice design, cloning and consent: HELD. elevenlabs/voice-design.md,
  sound-designer/frameworks/sound-rights-and-consent.md.
- T16 Dubbing and lip-sync to picture: HELD. playbooks/dub-an-arabic-film.md,
  elevenlabs/dubbing.md.
- T17 Native-listener test of Arabic: HELD. playbooks/native-listener-test.md.
- T18 Speech alignment and forced timing: THIN.
  elevenlabs/transcription-and-alignment.md; no phoneme-level alignment tool
  method.
- T19 Singing, chant and nasheed voice: MISSING. No file; sacred recitation is
  in film-editor, not voice.
### Dialogue

**Edit**

- T20 Dialogue cleaning: noise, hum, clicks: HELD.
  video-editing/dialogue-cleanup.md, playbooks/repair-dialogue.md.
- T21 Spectral repair and de-reverb: THIN. dialogue-cleanup.md; no
  spectral-editing method; a model has no spectral editor.
- T22 ADR and replacement lines: THIN. playbooks/foley-and-adr-request.md; no
  ADR session or cueing method.
- T23 Dialogue premix, levels and room matching: THIN.
  video-editing/mixing-and-loudness.md; no premix and reverb-matching method.
- T24 Audio isolation and voice changer: HELD.
  elevenlabs/audio-isolation-and-effects.md.
### Effects

**Design**

- T25 Effects vocabulary and layering: HELD. frameworks/effects-vocabulary.md,
  video-editing/sound-design.md.
- T26 Effects to picture and sync: HELD. playbooks/effects-to-picture.md,
  scripts/sync-window.mjs.
- T27 Foley, footsteps, cloth and props: THIN.
  playbooks/foley-and-adr-request.md; request only, no foley design method.
- T28 Ambience, room tone and beds: HELD. video-editing/sound-design.md,
  dialogue-cleanup.md (room tone).
- T29 Whooshes, risers, hits and transitions: HELD.
  frameworks/effects-vocabulary.md, video-editing/sound-design.md.
- T30 Designing silence and sound-off: HELD. playbooks/sound-off-and-silence.md.
- T31 Synthesised and procedural sound: THIN.
  video-editing/music-led-and-synthesised-sound.md; no synthesis method or open
  synths.
- T32 Field recording and sample sourcing: MISSING. No file; no open sample
  sources list.
- T33 Effects libraries and licences: THIN. external/sound-effects
  (LICENSES.md); no catalogue of free commercial libraries.
- T34 Sound design for UI, apps and logos: THIN.
  playbooks/brand-sound-system.md; no UI-sound method.
### Music

**Craft**

- T35 Music direction and brief: HELD. video-editing/music-direction.md,
  playbooks/music-for-the-piece.md.
- T36 Music editing and fitting to picture: THIN. video-editing/music-editing.md
  (66 lines).
- T37 Beat grid, tempo and sync: HELD. frameworks/beat-grid-and-sync.md,
  playbooks/work-to-the-beat-grid.md.
- T38 Generated music and its limits: HELD. elevenlabs/music-craft.md,
  music-api.md, gemini/music-guide.md.
- T39 Stem separation and remixing: MISSING. No file (open models such as Demucs
  not named).
- T40 Brand sound system and sonic logo: HELD. playbooks/brand-sound-system.md.
- T41 Trending sound requests: HELD. playbooks/trending-sound-request.md.
- T42 Cinema trailer sound: HELD. playbooks/cinema-trailer-sound.md,
  frameworks/trailer-and-theatrical-sound.md.
**Rights**

- T43 Music licensing, sync and master rights: HELD.
  frameworks/music-and-licensing.md, playbooks/music-clearance-request.md.
- T44 UAE rights bodies and tariffs: THIN.
  compliance/music-and-broadcast-rights.md; no tariff table.
- T45 Library music and stock sources: THIN. frameworks/music-and-licensing.md;
  no source catalogue with terms.
### Mix

**Mix**

- T46 Mix the piece: balance, EQ, dynamics: HELD. playbooks/mix-the-piece.md,
  video-editing/mixing-and-loudness.md.
- T47 Ducking and side-chain: HELD. frameworks/levels-ducking-and-bands.md,
  video-editing/sound-finishing.md.
- T48 Reverb, delay and space: THIN. frameworks/effects-vocabulary.md; no
  space-design method.
- T49 Automation and bus design: THIN. playbooks/mix-the-piece.md; no bus map or
  automation rules.
- T50 Stems, M and E, and hand-off: HELD. playbooks/stems-and-hand-off.md,
  checklists/pre-handoff.md.
- T51 Final listen and review: HELD. playbooks/final-listen.md,
  checklists/final-listen.md.
- T52 Fixing a bad sound from client feedback: HELD.
  playbooks/fix-a-bad-sound.md, client-feedback-repair.md.
- T53 Mastering for streaming and social: THIN.
  video-editing/loudness-standards.md; no mastering chain method.
### Delivery

**Formats**

- T54 Stereo, 5.1, Atmos and binaural: THIN.
  frameworks/spatial-and-delivery-formats.md; no object-bed or renderer detail.
- T55 Cinema sound spec and loudness: THIN.
  frameworks/trailer-and-theatrical-sound.md; no DCI level calibration.
- T56 Broadcaster audio spec intake: HELD. playbooks/broadcaster-spec-intake.md.
- T57 Radio and audio spots: HELD. playbooks/radio-and-audio-spot.md,
  platform-specs/ads/audio-ads.md.
- T58 Podcast and audiobook production: THIN. platform-specs/ads/audio-ads.md;
  no podcast chain.
- T59 File metadata: BWF, iXML, loudness tags: THIN.
  video-editing/export-and-delivery.md; no metadata reference.
**Process**

- T60 Making the sound pass document: HELD. playbooks/make-the-sound-pass.md,
  templates/sound-pass.md.
- T61 Live failure and incident response: HELD.
  playbooks/live-failure-incident.md.
- T62 Generated-audio faults: HELD. frameworks/generated-audio-faults.md.
- T63 Refresh cadence of tool knowledge: HELD. scripts/refresh-cadence.mjs.
### Tools

**DAW**

- T64 DAW operation (Pro Tools, Reaper, Fairlight, Logic): THIN.
  frameworks/daw-and-tool-map.md, video-editing/daw-control-names.md [marked
  unverified]; no DAW reference.
- T65 Plugin chains: EQ, compressor, limiter, de-esser: THIN.
  video-editing/sound-finishing.md; plain-terms level.
- T66 Restoration suites (RX-class tools): MISSING. No file; only hand-over
  line.
**Open**

- T67 FFmpeg audio filters (loudnorm, afftdn, acompressor): THIN.
  sound-designer/tools.md, video-editing/sources.md; no option-level reference.
- T68 Open DAWs and editors (Ardour, Audacity, Reaper trial): MISSING. No file.
- T69 Python audio (librosa, pyloudnorm, soundfile): MISSING. No file.
- T70 Open synths, samplers and sound libraries: MISSING. No file.
- T71 ElevenLabs API: speech, effects, music, dubbing: HELD. elevenlabs/ (26
  files) and sound-designer/tools.md.
- T72 Whisper and open ASR for transcripts: THIN. film-editor playbook
  auto-captions (not loaded here); sound pack lacks it.
### Choosing the approach

**Fit to the brief**

- T73 Music, voice or silence fit to the brief: HELD.
  playbooks/music-for-the-piece.md, sound-off-and-silence.md.
- T74 Generated against recorded voice choice: THIN.
  frameworks/speech-models-and-settings.md, sound-rights-and-consent.md; no
  decision rule by brief.
- T75 Tool route fit (engine, ElevenLabs, a person's DAW): HELD.
  frameworks/daw-and-tool-map.md.
## Tools of a top practitioner

Each: tool; agency can use it (open, free, in LEDGER, or needs
the owner); taught to vendor-documentation depth (yes, partly, no).

- ElevenLabs (speech, effects, music, isolation, dubbing): in LEDGER;
-  taught yes, near vendor depth (26-file pack).
- Gemini audio and music models: in LEDGER; taught yes (gemini pack).
- FFmpeg audio filters (loudnorm, afftdn, arnndn, sidechaincompress,
-  acompressor, alimiter): open, in LEDGER; taught partly.
- The host sound engine (packages/studio/src/sound): in the
-  repository; taught yes (tools.md).
- Reaper (low-cost licence), Ardour (open, GPL), Audacity (open):
-  Ardour and Audacity open, Reaper needs the owner; not taught.
- Pro Tools, Fairlight (in Resolve), Logic, Nuendo: paid or deferred;
-  needs the owner; hand-over routes only.
- iZotope RX and similar restoration, FabFilter, Waves: paid; needs
-  the owner; named only as hand-over.
- Demucs (open) for stem separation, Whisper for ASR, pyloudnorm and
-  librosa in Python: open; licences to check; not taught.
- Vital, Surge XT, Helm, VCV Rack (open synths), SuperCollider, Faust:
-  open; not taught.
- Freesound (Creative Commons items, check each licence), and
-  CC0 libraries: open with per-item licence; not taught.

## Gaps ranked by UAE demand

1. Open and scripted audio tool depth: FFmpeg audio filters, Python audio, open
   DAWs, open synths, sample sources, stem separation, Whisper (T67, T69, T68,
   T70, T32, T39, T72, T33, T31): about 9 topics; a skills/audio-open pack.
2. Dialogue and repair craft: spectral repair, ADR, premix, phase, masking,
   restoration hand-over (T21, T22, T23, T03, T01, T66):
   playbooks/adr-session.md, dialogue-premix.md.
3. Mix and master craft: reverb and space, buses and automation, mastering
   chain, plugin chains, DAW references (T48, T49, T53, T65, T64).
4. Formats and delivery: Atmos and binaural, cinema calibration, podcast,
   metadata, audio description (T54, T55, T58, T59, T05).
5. Rights and sources: UAE tariffs, library music sources (T44, T45); voice
   extras: alignment, singing and chant (T18, T19).
