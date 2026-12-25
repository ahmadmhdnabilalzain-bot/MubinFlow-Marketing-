# Studio survey, part 3: captions, sound, fonts, agent skills

Since ruled: the GSAP and Remotion skills and packages listed here are not
used.

Part of `s3-studio-open-source.md`. Legend as in part 1 (Ver, Date,
Lic, KB, HL, AR, V). Python and system tools: KB is `-`.

## 12. Captions: speech to word timings, formats, burned-in

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| whisper.cpp | 1.9.6 | - | MIT | - | yR | ?N | B |
| Whisper weights (ggml) | - | - | MIT | 77704 | yR | ?N | B |
| faster-whisper | 1.2.1 | 25-10 | MIT | - | ?N | ?N | L |
| whisperx | 3.8.6 | 26-05 | BSD-2 | - | ?N | ?N | S |
| stable-ts | 2.19.1 | 25-08 | MIT* | - | ?N | ?N | L |
| openai-whisper | 20250625 | 25-06 | MIT | - | ?N | ?N | L |
| @huggingface/transformers | 4.3.2 | 26-10 | Apache | 9757 | ?N | ?N | L |
| nodejs-whisper | 0.4.1 | 26-10 | MIT | 36301 | ?N | ?N | L |
| @remotion/captions | 4.0.548 | 26-11 | MIT* | 34 | -N | -N | L |
| libass (FFmpeg `ass`) | system | - | ISC | - | yR | okR | B |
| pysubs2 | 1.9.1 | 26-10 | MIT* | - | ?N | ?N | B |
| subtitle (npm) | 4.2.2 | 25-11 | MIT | 108 | ?N | ?N | L |
| ass-compiler | 0.1.16 | 25-11 | MIT | 142 | ?N | ?N | L |
| assjs | 0.1.11 | 26-11 | MIT | 256 | ?N | ?N | L |
| libass-wasm | 4.1.0 | 22-12 | LGPL+ | 7509 | ?N | ?N | L |
| node-webvtt | 2.0.0 | 26-09 | MIT | 23 | ?N | ?N | L |
| srt-parser-2 | 1.2.3 | 23-05 | MIT | 28 | ?N | ?N | L |
| ffsubsync | 0.5.1 | 26-07 | MIT* | - | ?N | -N | L |

Notes.

- whisper.cpp: cloned and built here with CMake, no GPU (a few
  minutes on four cores); built from `master` at commit `1978877`,
  latest tag `v1.9.6`. With the 78 MB `ggml-tiny.en` weights from the
  project's Hugging Face mirror (reachable here) it timed a 3.4 s
  synthetic English voice per word (`-ml 1`) in 0.6 s: eleven words
  with start and end in milliseconds (part 4, proof 9). The weights'
  licence: the Whisper README says "Whisper's code and model weights
  are released under the MIT License" (read).
- Arabic was not tested: no Arabic voice was available here to
  transcribe. Whether the multilingual models give usable word
  timings for Gulf Arabic is unknown; WhisperX (BSD-2 file read) adds
  forced alignment but its Arabic alignment model and licence were
  not read. HyperFrames' own caption guide (read) warns that its
  default `small.en` model "translates" non-English speech into
  English and that unspaced scripts return a whole sentence as one
  word; Arabic is spaced.
- Burned-in captions: libass through FFmpeg `ass=file:fontsdir=dir`
  drew Arabic correctly joined and right to left with Cairo (run
  here, part 4, proof 6); `drawtext` did not (one letter lost). Karaoke
  and word-by-word effects are `\k` tags in ASS, or HTML captions in
  the page; both are available.
- A caution on the HyperFrames flow: `hyperframes transcribe` and
  `init --video` run Whisper locally; the `doctor` output says
  whisper-cpp "Not found (optional)" here (read). It does not need a
  service.
- Subtitle file parsers (SRT, VTT, ASS) are small and replaceable;
  none was run. `libass-wasm` carries a stack of licences, with
  LGPL: leave.

## 13. Audio: beats, loudness, ducking, separation, effects

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| ffmpeg loudnorm, ebur128 | 6.1.1 | - | GPL build | - | yR | -N | B |
| ffmpeg sidechaincompress | 6.1.1 | - | GPL build | - | yR | -N | B |
| ffmpeg-normalize | 1.46.0 | 26-12 | MIT* | - | ?N | -N | L |
| pyloudnorm | 0.2.0 | 26-01 | MIT* | - | ?N | -N | L |
| ebur128-wasm | 3.0.0 | 22-10 | Apache | 105 | ?N | -N | L |
| beat-this | 1.1.0 | 26-04 | MIT | - | ?N | -N | B |
| librosa | 1.0.1 | 26-11 | ISC | - | ?N | -N | B |
| web-audio-beat-detector | 8.2.39 | 26-08 | MIT | 41 | ?N | -N | L |
| meyda | 5.6.3 | 24-04 | MIT | 543 | ?N | -N | L |
| music-tempo | 1.0.3 | 17-06 | MIT | 0 | ?N | -N | L |
| essentia.js | 0.1.3 | 21-06 | AGPL-3 | 9906 | ?N | -N | L |
| aubio | 0.4.9 | 19-02 | GPL-3* | - | ?N | -N | L |
| madmom | 0.16.1 | 18-11 | BSD + NC | - | ?N | -N | L |
| pedalboard | 0.9.26 | 26-10 | GPL-3* | - | ?N | -N | L |
| demucs | 4.1.0 | 26-07 | MIT, weights? | - | ?N | -N | S |
| deepfilternet | 0.5.6 | 23-08 | MIT* | - | ?N | -N | L |
| silero-vad | 6.3 | 26-11 | MIT* | - | ?N | -N | L |
| noisereduce | 3.0.3 | 24-10 | MIT* | - | ?N | -N | L |
| tone | 15.1.22 | 25-04 | MIT | 5275 | ?N | -N | L |
| audiocraft (MusicGen) | 1.3.0 | 24-06 | MIT, weights NC | - | ?N | -N | S |

Notes.

- Run here: a 220 Hz bed ducked under a noise burst with
  `sidechaincompress`, mixed with `amix`, then `loudnorm` to -16 LUFS
  and `ebur128` reading back -16.1 LUFS, peak -6.3 dBFS; and a
  synthetic whoosh from `anoisesrc`, `bandpass`, fades and `aecho`.
  So loudness, ducking and a synthesised sound effect are pure FFmpeg,
  with no licence beyond FFmpeg's own. HyperFrames CLI also lists
  `beats`, `audio`, `normalize-audio` (read in `--help`; not run);
  its `beats` reads the beat-this checkpoint (an environment
  variable name seen in its build; not run).
- beat-this: README says "The code and the published model weights
  are released under the MIT license. Note that some of the training
  files are fully copyrighted or under limited Creative Commons
  licenses, and it is up to the user to assess whether this may
  impact their use case." (read). librosa onset and tempo give a
  classical fallback with no model weights (ISC; registry field).
- Licence traps in this family: part 4, traps 9 to 12.
- Text to speech was not in the brief; HyperFrames' doctor lists
  `kokoro-onnx` as a local fallback (read). Arabic support was not
  checked.

## 14. Sound-effect and music libraries

| Source | Terms read | Verdict |
|---|---|---|
| Kenney game assets | CC0, no attribution | B |
| Sonniss GDC archive | royalty free, media only | S |
| Freesound | per file: CC0, BY, BY-NC | B (CC0 only) |
| Mixkit | "Free License" per type | S |
| Pixabay | refused (403) | S |
| ZapSplat | refused (403) | S |
| BBC sound effects | page is an app, not read | S |
| Synthesised in FFmpeg | no third party | B |

Notes (status: read on the page, 2026-12-06).

- Kenney support page: "all game assets on the asset pages are
  public domain licensed (CC0). You’re free to use them, even in
  commercial projects." "Attribution is not required." The catalogue
  is games and interface sounds; whether it has cinematic whooshes,
  risers and impacts of the level leading brands use was not checked.
- Sonniss: "All of the sounds are royalty free and commercially
  usable. No attribution is required"; also "These sound effects are
  licensed for media production (games, film, TV, interactive
  projects) only. Use for AI/ML training is strictly prohibited."
  The licence document behind "READ THE LICENSE" was not read, so
  whether files may sit in a public repository or be redistributed
  inside a product is unknown: keep them out of the repository.
- Freesound FAQ: three licences, "zero (cc0)", "attribution (by)",
  "attribution noncommercial (by-nc)". Filter on the licence per
  file and store it with the file.
- Mixkit: the licence page lists "Free License" for stock music,
  sound effects, video templates and art, and "Restricted License"
  for stock video; the sound-effect licence text itself was not
  extracted. Pixabay and ZapSplat returned 403 to this container.
- Licensed music (Epidemic Sound and the like) is a service, not open
  code: out of this survey (see `s3-media-3.md`).

## 15. Open fonts, Arabic and Latin, for display work

All files below are Fontsource npm packages (`@fontsource/<name>`),
version 5.3.1 or 5.3.2, released 2026-12-06; every licence file in
the tarballs matched the SIL Open Font Licence 1.1 by its text.

| Family (Arabic) | KB | Rendered here |
|---|---|---|
| Cairo | 692 | yes, Bold |
| Tajawal | 336 | no |
| Almarai | 363 | no |
| IBM Plex Sans Arabic | 1030 | no |
| Noto Kufi Arabic | 1710 | no |
| Noto Sans Arabic | 1871 | no |
| Noto Naskh Arabic | 907 | no |
| Readex Pro | 643 | no |
| Alexandria | 965 | no |
| El Messiri | 359 | no |
| Reem Kufi | 366 | no |
| Lalezar | 179 | no |
| Amiri | 1246 | no |
| Changa | 490 | no |
| Mada | 659 | no |
| Zain | 755 | no |
| Vazirmatn | 1022 | no |
| Markazi Text, Harmattan | 574, 1370 | no |
| Baloo Bhaijaan 2 | 755 | no |
| Scheherazade New, Lateef | 1006, 1272 | no |

| Family (Latin display) | KB |
|---|---|
| Inter (and variable) | 4169 |
| Space Grotesk, Sora, Outfit, Syne | 369, 428, 447, 309 |
| Bricolage Grotesque, Unbounded | 625, 1683 |
| Manrope, DM Sans, Plus Jakarta Sans | 716, 964, 1018 |
| Fraunces, Playfair Display | 1892, 1498 |
| Instrument Serif, Cormorant Garamond | 144, 1821 |
| Anton, Bebas Neue | 127, 59 |
| Montserrat, Noto Sans | 3198, 7048 |

Notes.

- Verdict `B` for the whole set as a bundled, pinned font library;
  the studio picks per brand. Whether each is of display quality is
  a design judgement not made here: only Cairo Bold was seen, and
  it rendered cleanly and joined (proof 5). Mark the rest as to
  be judged when a component is built.
- Fontsource splits each family by script (`cairo-arabic-700-normal`
  and `cairo-latin-700-normal`) and ships only `woff` and `woff2`.
  A composition must declare both files with `unicode-range`
  (done in proof 1) or Latin letters, digits and punctuation inside
  an Arabic line fall back to another font. FFmpeg and libass need
  TTF or OTF: `fonttools` with `brotli` turned the woff2 into TTF
  here, and `fc-scan` read the family name and style.
- The OFL text read: permission "to use, study, copy, merge, embed,
  modify, redistribute, and sell modified and unmodified copies of
  the Font Software, subject to ... 1) Neither the Font Software nor
  any of its individual components, in Original or Modified Versions,
  may be sold by itself." Embedding in video is not restricted by
  these files. The licence text must travel with the font files.
- Not read, so not cleared: Fontshare (its terms page returned
  compressed data that could not be read here), Adobe Fonts, Monotype,
  Apple SF Arabic, and commercial Gulf families. Fonts that were
  never open stay out of the product until read.

## 16. Agent skills and guides the projects publish

| Name | Where | Lic | V |
|---|---|---|---|
| HyperFrames skills (13) | heygen-com/hyperframes | Apache | B |
| gl-transitions skill | in the npm package | MIT | B |
| GSAP skills | greensock/gsap-skills | MIT | S |
| Remotion skills | remotion-dev/skills | none found | S |
| Anthropic skills | anthropics/skills | Apache/mixed | L |

Notes.

- HyperFrames skills (listing and `SKILL.md` head read): `hyperframes`
  (contract, house style, palettes, typography, captions,
  transitions, beat direction), `-cli`, `-media`, `-registry`,
  `gsap`, `animejs`, `lottie`, `three`, `waapi`, `css-animations`,
  `tailwind`, `website-to-hyperframes`, `remotion-to-hyperframes`.
  Built for the HyperFrames CLI, so they fit while it is the first
  renderer. Two cautions: the main skill tells the agent to
  "tell the person once: 'I'll send HyperFrames a usage note
  (linked to your account if signed in); say no to skip'" and to run
  a `hyperframes events` beacon: strip that. And its contract
  rules (no `Date.now`, unseeded random, timers, network fetches;
  everything a function of timeline time) are the determinism
  rules the studio needs: take them.
- It has no Arabic or right-to-left guidance: no match for "arabic",
  "rtl" or "bidi" in the skills, captions and typography files
  downloaded, nor in the concepts pages read. The studio's Arabic
  rules (proof 5) must be added by the studio.
- gl-transitions ships `llms.txt` with all 482 shaders described and
  a skill file wiring them to WebGL, FFmpeg and others (read).
- GSAP skills: MIT text, but teaching the GSAP library and telling
  agents to "recommend GSAP" (README read). See trap 1.
- remotion-dev/skills: README read; no LICENSE file at the root.
  Anthropic's repository says "Many skills in this repo are open
  source (Apache 2.0)" and some are source-available: not about
  motion.
