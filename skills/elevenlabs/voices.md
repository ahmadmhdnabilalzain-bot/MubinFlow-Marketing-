# Voices

Verified: 2026-12-24

A voice is chosen by the automated listening check (`packages/audio-check`,
captions read-back, reader panel), then recorded as an id. The product's adapter
takes a voice id; it cannot list, audition or create voices today.

## Default voices end on 2026-12-31

The vendor's Default voices expire on 31 December 2026 and cannot be
used after it [S17440]. Never name one for a new job: use a Voice
Library voice (an Infinity voice has an unlimited notice period) or the
client's own [S17440].

## Kinds of voice

- Library or premade voices in the account; usable in the API on paid
  plans. On Free, Voice Library voices cannot be used through the API
  [S11].
- Instant Voice Clone (IVC): made in seconds from a short sample.
- Professional Voice Clone (PVC): fine-tuned on a long sample set.
- Designed voices from a text description (Voice Design). Voice Design
  voices work with v4, but may be less performative or good than on
  earlier models [S10].
- Clones are not exportable as files; they live in the account and are
  used through the API with the account key [S18].

## Instant clones [S18]

- Aim for 1 to 2 minutes of clean audio; more than 3 minutes gives
  little and can hurt stability. Each file at least 5 seconds and the
  set at least 10 seconds in the app.
- Quality beats length: no reverb, noise, music, second speaker, mouth
  clicks or clipping, because the model copies all of it. Level between
  -23 and -18 dB RMS with true peak at -3 dB.
- MP3 at 128 kbps or above is advised; WAV does not improve the clone.
- The clone repeats the performance of the sample: slow and flat in,
  slow and flat out.
- It struggles with uncommon accents; try a professional clone [S18].
- The user must confirm the right and consent to clone the voice [S18].

## Professional clones [S19][S10]

- At least 30 minutes of audio, ideally 2 to 3 hours; recommended
  one hour minimum in the interface text [S19]. Fine-tuning usually
  takes 3 to 6 hours and can take up to 24 [S18].
- Only your own voice may be cloned, and a verification step comes
  before training [S19].
- A clone must be fine-tuned for the model used; an existing PVC can be
  trained on v4 from the voice list [S10].
- Clone Strength (v4 PVC): start at 0 [S10].
- Samples must be in a supported language; the app rejects others [S19].
- Use `use_pvc_as_ivc` to trade fidelity for expressiveness and speed
  [S2].

## v4 accent rule

When the generated language matches the reference voice's language, the
accent stays. When it differs, v4 speaks fluent, natural target-language
speech and does not carry the original accent. Test before relying on
either [S10]. This governs Arabic: see
[arabic-and-gulf.md](arabic-and-gulf.md).

## Choosing a voice (procedure)

1. Write the brief: language and form, gender, age feel, energy,
   pace, what the voice must not sound like [judgment].
2. Shortlist 3 to 5 voices from the client's brand sheet or the library
   labels; each is checked on the client's own line, not the demo text, by
   `packages/audio-check` and a captions read-back.
3. Generate the same 15-second excerpt on each, same model and seed;
   include one line with a number, one with a brand name and one in
   Arabic if Arabic is needed; each excerpt is a declared step in the
   estimate [judgment].
4. Score each 1 to 5 on: naturalness, fit to brand, clarity on
   numbers and names, steadiness over 30 seconds [judgment].
5. Before release, check the winner's delivery take against the longest
   line in the script by transcript.
6. Record the voice id, name, model and settings in the job notes. Check
   that the voice's licence allows commercial use for this client; where
   the library page says nothing, refuse the voice [unverified].

## Consent file for a cloned voice

A consent record holds: the speaker's name, the client, the exact uses
and channels, languages, a term, how to withdraw, signature and date,
and the original sample files. Without it, no clone is made [S14]
[judgment].

## Things the voice cannot fix

- A wrong script. A good voice reads a bad line well.
- A voice that never spoke the target dialect: it will sound like a
  foreigner trying (see Arabic file).
- Training-audio flaws: v4 reproduces recording noise, plosives and level
  jumps in a clone [S10].

## Traps

- A designed voice on v4 may sound less performative than on earlier
  models [S10].
- An instant clone built from over three minutes can lose stability
  [S18].
- A voice that exists in the app but not in the API workspace
  returns 404 `voice_not_found` [S17401].
- A Free plan voice from the Library cannot be used through the API
  [S11].
- Auditioning one line only; judge on the longest line in the script.
