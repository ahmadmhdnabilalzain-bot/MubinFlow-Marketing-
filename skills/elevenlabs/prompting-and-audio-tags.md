# Prompting and audio tags

Verified: 2026-12-14 (best-practices page re-read)

The script is the main control. What a model accepts differs by
model; check the table first.

## What each model family takes

- Eleven v4 and v3: audio tags in square brackets, punctuation,
  capitals, ellipses. No SSML `<break>` tags [S8][S10].
- Multilingual v2 and the Flash models: SSML `<break time="x.xs" />` up
  to 3 seconds; many breaks in one request can make the voice speed up,
  add noise or turn unstable [S8]. Phoneme tags work on
  `eleven_flash_v2` only, per the page [S8].
- All models: dashes for short pauses, ellipses for hesitation; both
  are less consistent than a break tag [S8].

## Audio tags on v4 (and v3)

A tag directs delivery or adds a sound, written in brackets before the
words it governs: `[whispers] I never knew it could be this way.` [S8]

Tag groups on the page [S8]:

- Voice: `[laughs]`, `[laughs harder]`, `[starts laughing]`, `[wheezing]`,
  `[whispers]`, `[sighs]`, `[exhales]`, `[sarcastic]`, `[curious]`,
  `[excited]`, `[crying]`, `[snorts]`, `[mischievously]`.
- Sound: `[gunshot]`, `[applause]`, `[clapping]`, `[explosion]`,
  `[swallows]`, `[gulps]`.
- Special and experimental: `[strong X accent]`, `[sings]`, `[woo]`.
  The page warns that experimental tags vary between voices.

Rules that follow from the page:

1. Describe a voice quality, not a sound cue, when you mean delivery:
   `[low, gravelly voice]` rather than a word that could be read as a
   noise. v4 is trained on both delivery styles and effects, so an
   ambiguous tag may be played as a sound [S8].
2. Match the tag to the voice. A meditative voice will not shout well; a
   high-energy voice will not whisper convincingly [S8].
3. Tags land more reliably when the delivery exists in the voice's
   training data; v4 can follow a tag the voice never trained on, but the
   result may be poor [S8].
4. Combine tags sparingly: two to three per paragraph at most
   [judgment]. Tags are characters and cost money [judgment].
5. Test every tag you plan to ship on the actual voice; do not trust
   the list [S8].
6. Never leave a tag out of sight: listen for tag words being spoken
   aloud. If one is, remove it and re-take [judgment].

## Punctuation as direction

On v4: ellipses add pause and weight, capitalisation adds emphasis,
ordinary punctuation sets rhythm [S8]. Use one capitalised word per
sentence at most [judgment]; more reads as shouting.

## Emotion without tags (older models)

Narrative cues such as "she said, her voice trembling" steer emotion,
but the model speaks the cue aloud; it has to be cut in an editor
afterwards [S8]. For client deliverables, prefer tags on v4 and avoid
spoken cues.

## Pace

Pace follows the voice's training audio, so a fast voice stays fast.
Documented speed control is the `speed` setting (0.7 to 1.2) on models
that offer it; v4 has no such slider [S8][S10]. On v4, slow a line by
shortening sentences and adding ellipses.

## Multi-voice text

v4 handles multi-speaker prompts, but the supported route is the
dialogue endpoint with one voice per line (see
[dialogue.md](dialogue.md)) [S8].

## An editing brief for an LLM

When a model rewrites copy for speech, give it the rules below instead
of the whole page [S8][judgment]:

1. Keep every fact and figure unchanged; spell out numbers, currency
   and units as spoken (see normalisation file).
2. Break sentences over 25 words in two.
3. Insert at most one delivery tag per two sentences, chosen from the
   tested list for this voice.
4. Never add words, claims or stage directions that will be spoken.
5. Return the script and a list of every tag used.

## More from the best-practices page (read 2026-12-14) [S14610]

- The experimental group also lists `[strong X accent]`, `[sings]`,
  `[woo]` and a rude-noise tag; the page warns they vary by voice.
  For a UAE brand never ship a caricature accent tag, and keep the
  rude-noise and `[gunshot]` tags out of client work: tone, not
  capability (judgment).
- Layering: make speech and effects in segments and combine them in
  the edit; for sequences with exact timing, place single effects by
  hand rather than asking one prompt for the sequence.
- Phonetic experiment: if a name is wrong, try an alternate spelling
  before reaching for IPA; record the winning spelling in the
  client's dictionary.
- Feedback loop: change one thing at a time (a tag, a phrase, a
  punctuation mark) and keep the log row, as in
  [voice settings](voice-settings.md).
- Narrative cue ("he said, his voice slowing") also slows the pace but
  is spoken aloud; it is a last resort for models without tags.

## Choosing

- v4 or v3 delivery: tags and ellipses, no break tags; test each tag on
  the actual voice.
- Multilingual v2 or Flash: `<break>` for pauses up to 3 s, at most
  one per sentence; no audio tags.
- A pause of an exact length (a 1.2 s beat before a price): a break
  tag on a v2 model, or cut the silence in the edit on v4; do not
  stack ellipses and hope.
- Emphasis: one capitalised word per sentence, or re-order the
  sentence so the word falls last; italics and bold do nothing in
  speech.
- Emotion in a regulated or sober sector (a clinic, a bank): none or
  `[calm]`-type voice-quality tags only; leave laughs, sighs and
  accents out.
- A tag that keeps being read aloud: drop the tag and change the
  voice, not the tag.

## Failure modes

- Tag spoken aloud or turned into a noise: reword to a voice-quality
  phrase; remove if it persists.
- Voice sounds out of character: the tag fights the voice; pick another
  voice rather than stacking tags.
- Instability after many break tags (older models): reduce to one break
  per sentence or switch to punctuation [S8].
- Long monologue drifts: split the script and stitch (see
  [speech-request.md](speech-request.md)).
