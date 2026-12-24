- skills/elevenlabs/normalisation-and-pronunciation.md line 134: said
  normalisation is on by default; the field default is auto.
- skills/elevenlabs/prompting-and-audio-tags.md line 114: gave a route on
  models the adapter does not offer, unsaid.
- skills/elevenlabs/prompting-and-audio-tags.md line 116: offered a break tag
  on a v2 model the adapter refuses.
- skills/elevenlabs/recipes.md line 99: said lip sync is "not available here";
  speech is made in the shot.
- skills/elevenlabs/recipes.md line 87: said the voice changer is not in the
  adapter; it is.
- skills/elevenlabs/recipes.md line 92: routed captions through calls the
  adapter does not make.
- skills/elevenlabs/speech-request.md line 87: sent captions to forced
  alignment, which the adapter does not call.
- skills/elevenlabs/speech-request.md line 103: told the agent to use
  with-timestamps, which the adapter does not call.
- skills/elevenlabs/transcription-and-alignment.md line 101: chose timed speech
  and forced alignment, which the adapter lacks.
- skills/elevenlabs/sound-effects.md line 49: gave drum loop and synth pad
  prompts with no music plan condition.
- skills/elevenlabs/sound-effects.md line 92: advised three takes (two attempts
  at most) on a field not sent.
- skills/elevenlabs/studio-and-agents.md line 23: relied on a person editing
  chapters in the app.
- skills/elevenlabs/studio-and-agents.md line 75: chose Studio projects the
  agent cannot call.
- skills/elevenlabs/voice-settings.md line 94: asked for two takes as routine;
  one call, then a cause.
- skills/elevenlabs/voice-settings.md line 97: advised break tags on v3, which
  takes none and is not offered.
- skills/elevenlabs/voice-design.md line 56: wrote steps the agent has no way
  to run, unsaid.
- skills/elevenlabs/voices.md line 67: made several paid excerpts with no word
  that they are declared steps.
- skills/elevenlabs/voices.md line 70: called the first paid line the delivery
  after paid excerpts.
- skills/elevenlabs/pricing-and-quotas.md line 101: listed a live agent voice
  with no word that we do not sell it.
- skills/external/_blender-bridge/SKILL.md line 84: did not answer the
  brought-in "listen for drift and clipping" step.
- skills/ffmpeg/command-anatomy.md line 143: said a missing input exits 183;
  rerun on this build gives 254 (183 is unreadable data); now 254
- skills/ffmpeg/command-anatomy.md line 126: said an unknown option exits 1;
  rerun gives 8; now 8
- skills/ffmpeg/analysis-ffprobe.md line 133: same wrong exit code for a
  missing input; now 254 missing, 183 bad data
- skills/ffmpeg/troubleshooting.md line 107: repeated the wrong missing-input
  code 183; now 254
- skills/ffmpeg/stream-selection-and-map.md line 45: said a bad -map exits 1;
  rerun gives 234, as command-anatomy says; now 234
- skills/ffmpeg/transitions-xfade-acrossfade.md line 97: said 57 transitions;
  the filter help lists 58 (0 to 57) plus custom; now 58
- skills/ffmpeg/analysis-quality-metrics.md line 11: "the way a person does"
  against the pack rule that the viewer is a reviewing agent; now viewer
- skills/ffmpeg/analysis-filters-detectors.md line 134: "by listening" asked a
  person; agents check sound, now the listening tool
- skills/ffmpeg/audio-codecs-layouts-rates.md line 126: "judge by ear": no
  person's ear checks sound; now the listening tool
- skills/ffmpeg/audio-codecs-layouts-rates.md line 138: required a listen on
  earbuds and phone, which no agent can do; now the listening tool
- skills/film-editor/checklists/rights-scope-check.md line 35: allowed stock
  footage under a licence; settled: no stock video or photograph; now replaced
- skills/film-editor/examples/daleel-rough-cut.md line 17: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 20: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 22: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 23: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 25: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 27: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 34: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 35: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 37: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 49: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s
- skills/film-editor/examples/daleel-rough-cut.md line 51: end card held 2 s
  for a two-word line and a number; settled: reading time of all on it plus 1 s
  (3.4 s); shots re-timed, end card 3.5 s

## gates-reach single-line mends

- skills/ffmpeg/playbook-ad-versions.md
- skills/film-editor/checklists/caption-check.md
- skills/elevenlabs/voices.md: Default voice expiry 2026-12-31 was not said.
  Now says so, with its source. (maker pages re-read 2026-12-24).
- skills/elevenlabs/music-api.md: music overview now says 10 minutes, not 5.
  Now says so, with its source. (maker pages re-read 2026-12-24).
- skills/elevenlabs/voice-design.md: v4 design model and prompt rules missing.
  Now says so, with its source. (maker pages re-read 2026-12-24).

## Read whole again after the picture and film rules

- skills/elevenlabs/music-craft.md
  lines 38, 49, 53, 94, 101, 112 as read: brought to the rules on frames,
  real voices and likenesses, filming and music, or a plain error put right.
- skills/elevenlabs/voice-job-router.md
  lines 20, 39, 42, 65, 72 as read: brought to the rules on frames, real
  voices and likenesses, filming and music, or a plain error put right.
- skills/elevenlabs/worked-examples.md
  lines 30, 33, 107 as read: brought to the rules on frames, real voices and
  likenesses, filming and music, or a plain error put right.
- skills/ffmpeg/cutting-and-stream-copy.md
  lines 213 as read: brought to the rules on frames, real voices and
  likenesses, filming and music, or a plain error put right.
- skills/ffmpeg/overlays-and-logos.md
  lines 28 as read: brought to the rules on frames, real voices and
  likenesses, filming and music, or a plain error put right.
- skills/ffmpeg/playbook-bilingual-captioned-master.md
  lines 101 as read: brought to the rules on frames, real voices and
  likenesses, filming and music, or a plain error put right.
- skills/ffmpeg/prores-data-rates.md
  lines 4, 22, 66 as read: brought to the rules on frames, real voices and
  likenesses, filming and music, or a plain error put right.
- skills/film-editor/checklists/caption-check.md
  lines 19 as read: brought to the rules on frames, real voices and
  likenesses, filming and music, or a plain error put right.

## Read whole again after the repair branch was merged

- skills/ffmpeg/analysis-filters-detectors.md
  lines 22, 61, 162 as read: brought to the settled rules, or a plain error
  put right.
- skills/ffmpeg/analysis-quality-metrics.md
  lines 81, 108 as read: brought to the settled rules, or a plain error put
  right.
- skills/ffmpeg/platform-handoff.md
  lines 72 as read: brought to the settled rules, or a plain error put
  right.
- skills/ffmpeg/reframing-social-ratios.md
  lines 85 as read: brought to the settled rules, or a plain error put
  right.
