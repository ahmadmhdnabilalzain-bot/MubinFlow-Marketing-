# The Gulf method: how the shared method changes for a UAE piece

Verified: 2026-12-11

Use when a piece is for a UAE or Gulf audience, whatever the media or
model. The shared method is brief, intent, beats, spec, grammar, dialect
(see [film prompt anatomy](film-prompt-anatomy.md) and
[picture prompt anatomy](picture-prompt-anatomy.md)). This file says what
the Gulf does at each layer, so a prompt is derived, never copied. Detail:
[Arabic in pictures](gulf-method-pictures.md) and
[Arabic voice and the calendar](gulf-method-voice-calendar.md). Dress,
settings and gestures stay in
[emirates dress](emirates-dress-settings.md). The legal rules are in
`compliance`; the final cultural check is the Gulf reader's blind
panel read [judgment].

## The principle

The Gulf does not add a style. It adds constraints at five layers, and
most of them remove something from the model's job: words, numbers and
brand names are laid by the renderer, the voice is chosen from the
Gulf reader's shortlist, and the model is left the picture, the light and
the movement [judgment].
A model's default for the region is a stereotype (desert, costume,
skyline, a "calligraphy" swirl); the method never asks for the default
and never relies on a model's silence to avoid it.

Scope: no other country's dialect, dress or law (see
[UAE angle](../uae.md), Scope).

## Layer by layer

1. **Intent.** Ask first who sees it, where, in which language, and in
   which month. A Gulf audience reads both scripts and often both on one
   screen; "Arabic version" and "English version" are two intents with
   one brand, not a translation step at the end [judgment]. Write the
   register (formal MSA, Gulf colloquial, or mixed) into the intent
   before any beat, because it fixes the voice, the type and the words
   (see `arabic-editor`, registers).
2. **Beats.** Reading direction and the calendar change the order.
   - A right-to-left viewer may scan a frame from the right, so a beat
     that reveals left to right (a bar filling, a line of icons, a
     "before to after" wipe) may be mirrored for the Arabic cut. It is an
     untested convention [unverified]: test it before committing, by the
     [direction procedure](../uae.md) (one version against a mirrored
     version, same readers, stated threshold).
   - A beat that is spoken and shown at once needs the Arabic line length,
     which is not the English length (see the voice file, timing).
   - Ramadan, Eid and National Day change what a beat may show and when
     (see calendar rules in the voice file).
3. **Spec.** The spec carries three fields other markets seldom need:
   `text_in_frame` (default none; any words listed with their layer:
   rendered, never generated), `script_direction` (rtl, ltr or both) and
   `register`. Plus the people line written as plain description (garment,
   age, skin, setting), never a nationality label.
4. **Grammar.** The shared grammar puts the shot, subject, action, light
   and audio in a fixed order [S7][S8]. For the Gulf, add two clauses
   when needed and nowhere else: a clean area clause ("a plain empty
   third on the right for the line") and a mirror clause for an Arabic
   cut. Do not add "Arabic style" words; they steer to costume.
5. **Dialect.** Every model family has a dialect, its wording and
   limits (see [model families](model-families.md)). The Gulf rule on
   top: no model family is trusted for Arabic text until the test in the
   [Arabic text playbook](../playbooks/arabic-text-model-test.md) has
   passed for that model, version and setting. Until then the answer is
   composite. For voice the same: no Gulf accent is claimed from a model
   page; it is heard and confirmed (see voice file).

## Decision rule for any word, number or mark

Ask in this order and stop at the first yes:

1. Is it the brand's own, a price, a claim, a legal line, a religious
   phrase or a name? The renderer lays it from the `arabic-brand-sheet`.
2. Could the piece work without it? Remove it.
3. Is it decorative, unread lettering (a street scene, a shelf)? Ask the
   model for "no legible text" and accept soft, unreadable marks only if
   the accept row allows it; do not accept Latin-looking nonsense that
   would pass for real writing in a Gulf street.
4. Otherwise composite. Never ask a model for Arabic words as a shortcut.

## What models get wrong for the region (and the layer that fixes it)

Each row is a pattern seen in the pack's samples or stated by the
makers' pages, or marked [judgment] when it is practice only. A person
verifies each against the piece; no model claims are made beyond the
pages read (see the playbook for the dated claims).

- Arabic letters drawn disjoint or in reversed order (spec, grammar).
  Fix: no text asked; composite.
- Lettering that looks Arabic but spells nothing (spec).
  Fix: accept row checks every glyph with a reader.
- Faces from one narrow look (intent, spec).
  Fix: name the audience range in the people line.
- Desert or skyline as default setting (spec).
  Fix: name the setting; ban the default.
- Costume headwear on a non-Gulf character (spec).
  Fix: say the garment, not the region.
- Gestures the culture reads wrongly (beats).
  Fix: write hands at rest or holding the item.
- Daytime eating in a Ramadan scene (beats).
  Fix: iftar after sunset, family.
- Mixed-language line broken in order (dialect).
  Fix: renderer lays it; direction isolates.
- Voice with an accent from elsewhere (dialect).
  Fix: person confirms the voice's sample.
- Digits read in the wrong order or language (dialect).
  Fix: numbers written as words for speech.
- Flag, ruler or emblem generated (intent).
  Fix: never generated; `compliance`.

## Done when

- The intent names the language, register and month.
- The spec's `text_in_frame` is either none or lists each word with its
  renderer layer.
- Every Arabic line passed the gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`) and the Arabic
  editor.
- Accept rows from [accept rows](accept-rows.md) are written, plus the
  Gulf rows in the other two files.

Guidance for marketers, not legal advice; confirm with counsel or the
regulator before acting.

## Choosing

Pick the Gulf treatment by what the piece carries:

- Words in Arabic inside the picture: route by
  [Arabic in pictures](gulf-method-pictures.md): leave room and set
  live type, unless a model has passed the line test.
- Spoken Arabic: the voice method in
  [voice and calendar](gulf-method-voice-calendar.md).
- People, dress, gesture, setting: [dress and settings](
  emirates-dress-settings.md).
- A piece in Ramadan, Eid or National Day: the calendar part of the
  voice file; beats change before words do.
- A piece for no Gulf audience: this method is not needed. (UAE only,
  so this is the usual case for the pack.)
- Near alternative: translate an English brief. Wrong; the word, the
  number and the mark each pass the decision rule below.

## Decision rule

Every word, number and mark in frame is either live type from the
client's sheet, a supplied asset, or absent. A model's lettering is
never the final.
