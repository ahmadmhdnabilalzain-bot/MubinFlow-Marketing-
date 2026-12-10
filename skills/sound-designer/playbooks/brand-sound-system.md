# Brand sound system

Read when a brand needs a sonic identity: a sonic logo, a signature
palette of sounds, a voice rule, and rules for how they are used in
every film and audio spot.

**Trigger:** a new brand, a rebrand, a request for "a sound for the
brand", or a run of films whose sound drifts.
**Inputs:** `brand-guidelines`, `creative-direction`, `arabic-brand-sheet`,
existing `sound-pass` documents. Output is a section added to the
brand's `sound-pass` set; the Creative Director signs it.
**Output:** a brand sound sheet: sonic logo spec, voice rule,
palette, tempo and key, loudness profile, what is never done.

## Steps

1. Read the brand's character words from `brand-guidelines` and list
   three sound words for each (warm, dry, bright, round, sharp,
   slow). Done when each character word has a plain sound
   description and one counter-example.
2. Audit the sound already used: count the voices, beds and
   stings across the last five films. Done when the table shows
   what repeats and what drifts.
3. Set the voice rule: gender, age, register (Gulf or standard
   Arabic, the English accent), warmth, pace in words a second, and
   the one thing the voice never does. See
   [cast a brand voice](cast-a-brand-voice.md).
4. Design the sonic logo: 1 to 3 seconds, one to three notes or
   one sound object, ending on a resolved sound; it must work
   in mono, on a phone speaker and at low volume. Make
   five candidates, not one. [judgment] Done when each candidate has
   its prompt, model, settings and seed
   ([speech models](../frameworks/speech-models-and-settings.md)
   for model notes).
5. Test the candidates the way a listener meets them: a phone speaker,
   earphones, a car mono fold, a muted-first film. Pass lines:
   survives the mono fold with 3 LU or less loss; clear at
   -30 LUFS playback; the Arabic brand name said over or before
   it stays understood. Done when a record sheet is filled.
   Results are `to measure in the first real job`; no listener
   panel is run by the pack.
6. Choose and record the rights: music for a sonic logo should be
   made for the brand, with a written assignment from the maker,
   because a logo is used for years and a licence ends. A
   generated logo may not be protectable as one's own; confirm the
   plan's terms ([music and licensing](../frameworks/music-and-licensing.md))
   and take counsel on registration as a sound mark. [unverified]
7. Write the palette: 5 to 8 sounds (the logo, a rising sting, a
   close sting, a UI tick, a bed theme in two lengths, a room
   tone) with a name, a file, a length and a use. Done when a new
   film can be scored only from the sheet.
8. Write the usage rules: where the logo plays (end of film, first
   second of an audio spot, not over speech); its level (voice
   level or 3 dB under); length versions (1 s, 2 s, 3 s); never
   re-pitched, never in a tempo that clashes. Set the loudness
   profile per destination: see
   [levels](../frameworks/levels-ducking-and-bands.md).
9. Check against the cultural frame: no instrument or sound with a
   religious association used as a gimmick; Ramadan variant of the
   bed (slower, sparser); see [UAE angle](../uae.md).
10. Hand the sheet to the Director; keep every file named by
    brand, role and version.

## Decision points

- A tune that is catchy but close to a known song: stop; compare
  with a reference list and ask counsel before use. Close
  resemblance is a rights risk whatever the intent. [judgment]
- A client wants the founder's voice as the brand voice: needs
  written consent and an alternate for when the founder cannot
  record; do not clone silently.
- A small brand with a short budget: skip the full sheet; fix the
  voice rule, one bed and one sting.
- A single film in a one-off campaign: a campaign sound sheet only.

## Quality gate

- Five candidates tested, the record sheet filled, one chosen
  with the reason.
- Every file has its rights line and generation record.
- Usage rules are checkable: a reviewer can open a film and pass
  or fail each rule.

## Failure modes

- The sonic logo is a jingle: too long, never reused. Cap at 3 s.
- Different voices in each film: drift. The audit in step 2 finds it.
- A logo that only works loud: test at low level.
- A logo tuned for English that clashes with an Arabic call.

**Effort:** a full sheet 4 to 6 hours; a light one an hour.
Guidance for marketers, not legal advice; confirm with the regulator
or counsel before acting.
