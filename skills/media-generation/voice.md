# Voice

Verified: 2026-12-06

Speech comes from ElevenLabs. Higgsfield's pages read list picture
and video models only, so an Arabic or English voice-over is never
requested from it. Arabic specifics are in voice-arabic.md; consent
for a real voice is in never-in-a-request.md.

## Choosing the model

- Eleven v4: 90+ languages including Arabic, up to 100,000
  characters per request, native audio tags and IPA support; the
  maker calls it a net upgrade over v3 in almost every case [S1][S6].
- Eleven v3: 70+ languages, 5,000 characters per request; the v4
  prompting techniques also apply to it [S1][S6].
- Multilingual v2: 29 languages, Arabic listed as Saudi Arabia and
  UAE, 10,000 characters; the page calls it the most stable on
  long-form [S6]. It reads numbers and currency more naturally than
  Flash v2.5 [S1].
- Flash v2.5: 32 languages, 40,000 characters, built for low
  latency and a smaller model, so it reads symbols and numbers
  worse [S6][S1].
- Default for a client voice-over: v4. Fall back to Multilingual v2
  when v4 fails on numbers or long-form steadiness, and say so on
  the sheet. [judgment]

## Choosing the voice

1. Take the voice from the client's brand sheet if one is
   recorded. Otherwise pick from the account's voice library by
   language, age, register and pace and record the voice id.
2. Match the register to the destination: calm and warm for care and
   finance, brisk for retail, measured for property. [judgment]
3. A voice already delivering the style in its training data lands
   a tag more readily: a voice that never whispered may follow
   `[whispers]` less well [S1]. Pick a voice that already sounds
   like the delivery you need.
4. Use one voice per piece and per series for consistency.

## Anatomy of a speech request

1. Final script, already rewritten for the ear (below).
2. Model id and voice id.
3. Delivery directions as audio tags, placed where they apply.
4. Pronunciation fixes (voice-arabic.md).
5. Speed and stability settings.
6. Language code if the API takes one.
7. Output length target from the script's word count.

## Controls

- v4 and v3 do not support SSML break tags: control pauses with
  audio tags, ellipses and text structure [S1]. On other models a
  `<break time="x.xs" />` gives pauses up to 3 seconds, and many
  breaks in one request can cause speed-ups or artefacts [S1].
  Keep breaks to what the script needs.
- Audio tags such as `[whispers]`, `[sighs]`, `[excited]` direct
  delivery on v4; tags can be read as sound effects, so describe
  voice quality plainly (`[low, gravelly voice]`) [S1]. The model may
  speak a tag it misreads, so check the transcript for stray words.
  [judgment]
- Punctuation shapes delivery: an ellipsis adds a pause and
  weight; capital letters add emphasis [S1]. Use capitals on at most
  one word per sentence. [judgment]
- Speed: voice setting `speed`, default 1.0, from 0.7 to 1.2;
  extreme values may harm quality [S1]. Keep to 0.9 to 1.1; change
  the script before the speed. [judgment]
- Stability: lower is more expressive, higher is closer to a fixed
  baseline [S2]. Use higher stability for a narrated explainer and
  lower for an energetic ad. [judgment]
- Emotion: write it as context or explicit tags; the model may
  speak the guidance aloud if it is plain text, and that must be cut
  in post [S1].

## Rewriting the script for the ear

- Sentences of 12 to 18 words, one idea each. [judgment]
- Spell out numbers, currency, dates, times, units and abbreviations
  as they are spoken (voice-arabic.md has the rules).
- Remove anything that only reads on a page: brackets, slashes,
  "see below", hashtags, URLs, emoji.
- Put the name of the client or the product where a pause can
  precede it.
- Read-aloud length: about 150 words a minute for English
  narration; judge the first output's duration against the script.
  [judgment]

## Cloning

Cloning is for a voice the client or the speaker has authorised in
writing: a person's own voice for their own piece, with consent on
file for scope, languages, length and ads (video-production pack).
ElevenLabs bars cloning any living person's voice without explicit
and informed consent [S8].

- Source quality matters more than ever with v4: clean audio, one
  speaking style, no noise or distortion [S2].
- An instant clone can be made from a short sample; a professional
  clone uses much more audio and is fully supported on v4 [S2].
  Clone Strength applies to professional clones; start at 0% for
  most voices [S2].
- Cross-language: when the generated language differs from the
  clone's language, v4 produces fluent speech in the target
  language instead of carrying over the source accent [S2]. If the
  client expects the founder's accent in Arabic, say it will not.
- Under 18: never clone or record a child's voice; the provider's
  policy is understood to bar it too [unverified].

## Judging speech

See judging.md: from the timed transcript, compare to the script.

## Failure modes

- Reading from a page-style script: numbers misread, stress wrong.
- Raising speed to fit a length rather than cutting words.
- Stacking many tags: delivery becomes unstable.
- Choosing Flash for a script full of numbers.
