# Audio samples: voiceovers and music

Made 2026-12-20 for docs/plan/audio-voice-and-music.md (worker w-audio).
Every file is a mono mp3 at 40 kbps (voice) or stereo 64 kbps (music).

## How they were made

- Route: fal's queue (queue.fal.run), the one audio vendor whose
  credential is already set up in this environment (injected by the
  proxy; no key is in any file). No other vendor was called.
- Voice endpoints and settings:
  - ElevenLabs: `fal-ai/elevenlabs/tts/eleven-v3`, `voice` = a Voice
    Library id or preset name, `language_code` ar (none for English),
    `output_format` mp3_44100_64.
  - xAI: `xai/tts/v1`, `voice` eve (female) or leo (male), `language`
    ar-AE, ar-EG, ar-SA or en.
  - MiniMax: `fal-ai/minimax/speech-2.8-hd`, `voice_setting.voice_id`
    Arabic_CalmWoman or Arabic_FriendlyGuy, `language_boost` Arabic;
    English used Calm_Woman and Friendly_Person.
- Music endpoints: `fal-ai/elevenlabs/music` (`force_instrumental`
  true, 10 000 ms) and `fal-ai/lyria3` (30 s clip, cut to 12 s).
  `fal-ai/minimax-music/v2.6` was still queued after two minutes and
  was dropped.
- Each voice file was transcribed with `fal-ai/elevenlabs/speech-to-
  text/scribe-v2` and the transcript compared with the script (word
  match, Arabic letters normalised). This finds wrong words. It does
  not judge accent: Scribe writes dialect speech in standard spelling.

## File names

`<dialect>-<m|f>-<provider>.mp3`, and `music-<mood>-<provider>.mp3`.
Missing pairs are real gaps, not lost files: no Emirati or Kuwaiti
female ElevenLabs Library voice was found; xAI lists only ar-AE,
ar-EG and ar-SA.

## The lines read (written by the agent, not by a native speaker)

- emirati:
  هلا والله! تعال شوف عروضنا الجديدة، كل شي طازج ووايد حلو، ونستناك كل
  يوم. لا تفوّتها، الفرصة مو بتتكرر!
- egyptian:
  أهلاً بيك! تعالى شوف عروضنا الجديدة، كل حاجة طازة وبسعر حلو أوي،
  ومستنيينك كل يوم. ماتفوّتش الفرصة، دي مش هتتكرر!
- saudi:
  حيّاك الله! تعال شوف عروضنا الجديدة، كل شي طازج وبسعر مرّة حلو،
  وننتظرك كل يوم. لا تفوّتها، الفرصة ما تتكرر!
- lebanese:
  أهلين! تعا شوف عروضنا الجديدة، كل شي طازج وبسعر حلو كتير، وناطرينك كل
  يوم. لا تفوّتا، الفرصة ما رح تتكرر!
- syrian:
  أهلين وسهلين! تعا شوف عروضنا الجديدة، كل شي طازة وبسعر منيح كتير، وعم
  نستناك كل يوم. لا تفوّتا، الفرصة ما رح ترجع!
- kuwaiti:
  هلا والله! تعال شوف عروضنا الجديدة، كل شي طازج وبسعر حلو وايد، وننطرك
  كل يوم. لا تفوّتها، الفرصة ما تتكرر!
- moroccan:
  مرحبا بيك! جي تشوف العروض الجديدة ديالنا، كلشي طري وبثمن مزيان بزاف،
  وكنتسناوك كل نهار. ما تفوتش الفرصة، ما غاديش تتعاود!
- english:
  Welcome in! Come and see our new offers today. Everything is fresh and
  fairly priced, and we are waiting for you every day. Don't miss it!

## Voices used

ElevenLabs Library ids come from a third-party listing (json2video
Arabic page); its accent, gender and age labels are the uploader's.

- emirati m: pu898dCezKb5nwKM5RJV
- egyptian m: IES4nrmZdUBHByLBde0P
- egyptian f: L10lEremDiJfPicq5CPh
- saudi m: 2bnoa3wtrtcUW41TrSJM
- saudi f: aMmeBf0lzDYlouyfqNjh
- lebanese m: oJQlz7pz2yWd7MRmDUXm (listed Levantine)
- lebanese f: albaa6OioIhKtKdCEkQw (listed Levantine)
- syrian m: bJ9NjytdzbUo4Vxy5pI5
- syrian f: Wim44P0dU9HtjyzNnFsv
- kuwaiti m: G1QUjBCuRBbLbAmYlTgl
- moroccan m: A9ATTqUUQ6GHu0coCz8t
- moroccan f: ugVysa6SU3kBjf7zmeSV
- english m: preset Daniel
- english f: preset Sarah

## Script match (Scribe transcript against the script, 1.00 = exact)

```
dialect   | ElevenLabs | xAI       | MiniMax
          | m/f        | m/f       | m/f
emirati   | 0.95/ -    | 1.00/0.89 | 0.89/1.00
egyptian  | 0.88/0.93  | 0.93/0.93 | 0.78/0.78
saudi     | 0.95/1.00  | 1.00/1.00 | 1.00/0.95
lebanese  | 0.85/0.80  |  - / -    | 0.85/0.85
syrian    | 0.77/0.77  |  - / -    | 0.86/0.79
kuwaiti   | 0.85/ -    |  - / -    | 0.95/1.00
moroccan  | 0.76/0.60  |  - / -    | 0.84/0.82
english   | 1.00/1.00  | 1.00/1.00 | 1.00/1.00
```

Mean over Arabic files: ElevenLabs 0.84 (12 files, low 0.60),
xAI 0.96 (6, low 0.89), MiniMax 0.88 (14, low 0.78). English: 1.00.
Weakest files: moroccan-f-elevenlabs (0.60), moroccan-m-elevenlabs
(0.76), syrian ElevenLabs (0.77), egyptian MiniMax (0.78).

## What needs the owner's ear (or a native speaker's)

Nothing here has been judged for dialect. The score above is words
only. A native listener must rate every Arabic file on the rubric in
the plan (section 5). Listen in this order:

1. emirati-m-elevenlabs, emirati-m-xai, emirati-f-xai,
   emirati-m-minimax, emirati-f-minimax (the home market).
2. kuwaiti-m-elevenlabs, kuwaiti-m-minimax, kuwaiti-f-minimax.
3. saudi-*, egyptian-* (xAI and ElevenLabs first).
4. lebanese-*, syrian-* (the lines also need a native read).
5. moroccan-* (lowest script match; Darija is the hardest case).
6. music-*: three clips, to hear calm against upbeat.

Also needed from a native speaker: is each written line natural in
its dialect? The agent wrote them; none has been checked.

## Cost log

fal's answers carry no cost figure, so cost is by price table
(fal pricing page, 2026-12-20). Expected and estimated actual agree:

- 38 voice files, about 140 characters each: ElevenLabs 14 x USD 0.014,
  MiniMax 16 x 0.014, xAI 8 x 0.002 = about USD 0.44.
- 38 Scribe transcripts, about 6 minutes of audio: about USD 0.05.
- 3 music clips and 1 abandoned music request: under USD 0.60.
- 7 probe calls while proving the path: under USD 0.10.
- Total: about USD 1.2, no cap used, nothing unusual.
