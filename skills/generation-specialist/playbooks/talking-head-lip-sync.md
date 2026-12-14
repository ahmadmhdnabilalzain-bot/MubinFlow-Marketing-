# Playbook: talking head and Arabic lip-sync

Verified: 2026-12-10

## Trigger

An invented AI character speaks to camera in English or Arabic, for
more than a breath. Extends [speech to camera](speech-to-camera.md)
with the route we built in code (`packages/media-gen/src/lipsync-*.ts`).
Routes: `docs/benchmarks/routes/g08-talking-head.md` and `g20-*.md`.

## Inputs

The final script per language, the approved character still, the
`arabic-brand-sheet` for Arabic, the voice choice, the
`production-plan` row. No real face or voice without written consent
([people and consent](people-and-consent.md)).

## Choosing: pick by input type (searched 2026-12-10)

Reachable now: Higgsfield, ElevenLabs, RunPod, Gemini. A tool on
another account needs a sign-up, which is the managing director's
decision (4gi, 4db): listed, never signed up for. Published
comparisons are mostly by vendors (VEED, HeyGen, Higgsfield blogs): weak
evidence. No page or sample for Gulf Arabic was found for any tool
below; none was viewed.

1. Existing footage or dubbing. Best today: Sync Lipsync 3, reachable
   in the Higgsfield catalogue. Sync Lipsync 2 is its older model, no
   longer the pick. Sync names Arabic; clip limit not found.
2. Still portrait to talking presenter. Candidates: HeyGen Avatar IV
   (claims 175+ languages, Arabic translation page; needs a HeyGen
   account) and Hedra Character-3 (Tom's Guide lip-sync test winner;
   needs a Hedra account). Reachable now: a still made into a silent
   clip, then Sync Lipsync 3; or Intone. Pick stays Sync until a
   Gulf Arabic proof shows a candidate better.
3. Stylised character or custom acting. Candidates: Runway Act-One
   and Lip Sync, Kling Lip Sync (VEED, a rival, found it less accurate
   and 68% slower than its own model; reachable if the Higgsfield
   catalogue lists it, else a Kling account). Pick today: Seedance 2.5
   or Grok Video 1.5 with audio references, then Sync to correct.

Sources: tomsguide.com lip-sync battle; veed.io best lip-sync API
(2026); heygen.com Arabic translate page; kling.ai best lip sync
video AI. No pick changed: the new tools need an account and no Gulf
Arabic sample exists to compare.

## Steps

1. Write the script, final, before any voice. For Arabic the
   gulf-reader runs the attested-usage check
   (`../../gulf-reader/frameworks/attested-usage.md`): two blind reads,
   back-translation, two dated Gulf sources per dialect phrase; plain
   Modern Standard where unsettled, and always for health, finance and
   religion. Done when the sheet is signed.
2. Plan the clips with `planSpeech`. It splits at sentence ends, adds
   half a second of silence each end, and refuses a model whose longest
   clip is not found. Speech over the clip limit is not stretched: the
   plan makes some shots cut-aways (product, place, hands, back of the
   head) with the voice running under them. Done when no face shot is
   over the limit of the chosen model.
3. Voice with ElevenLabs direct (not a catalogue wrapper), Eleven v4,
   language `ar` or `en`; a finished film in another language is
   dubbed there (`../../elevenlabs/dubbing.md`) before Sync. Gulf voices:
   Hamad, Dana, Yousuf (narrator), Mohammed (Modern Standard with a
   Gulf tone). Not Khalifa: Gemini heard a robotic rhythm on one
   preview line, 3 of 5, 2026-12-10 (a screen, not a native
   listener; see the sound-designer's
   `gulf-voice-shortlist.md`). Any other Gulf voice is "to test":
   listen for rhythm, number reading and the brand name on the
   client's own line. Numbers as words. Make 3
   takes with 2 voices; keep the take whose transcript matches.
4. Make the mouth, one of two ways: audio into a film model
   (Seedance 2.5, MAGI-2, Grok Video 1.5, Intone), or a silent clip of
   the character passed to Sync Lipsync 3 with the audio. Front-facing,
   mouth clear, no hand near the face. Set duration mismatch to cut-off
   or silence, never bounce.
5. Check with Gemini through the relay (cap USD 1 a unit): transcript
   against script with `transcriptDiff` (zero word errors for Arabic),
   `figuresLost` for prices and phone numbers, then mouth, teeth and
   hands scored 1 to 5 against the sound. Watch the mouth on the
   pharyngeal sounds (ayn, ha), the emphatic consonants and qaf: a
   sync model gets these wrong first; slow the clip and check each
   in turn. Settle it free first (transcript, phoneme list, slot length);
   the paid clip is one call at the delivery tier.
   `acceptClip` needs 4 or more on each.
   A second reading, by a model viewer.
6. Compare candidates only on a proof: `rankByEvidence` ranks models
   that passed all checks; before a proof, no model is ranked and the
   first choice is Sync Lipsync 3 for Arabic (the only one that names
   Arabic) and a film model with audio for English.
7. Arabic lip-sync proof, before the full clip. Cut a 10 to 15 s proof
   of the hardest line: one with a price or phone number, the brand
   name, and the sounds a sync model gets wrong (ayn, ha, qaf, the
   emphatic consonants). Settle the free checks first (transcript,
   phoneme list, slot length), then make the one paid proof at the
   delivery tier. Score it with the step 5 reader. Done when the
   proof passes at 4 or more on mouth, teeth and hands and the
   transcript has zero word errors; a fail is a named cause and one
   change, never a retry of the same call (4eb). The full clip is made
   only from a passed proof.
8. Native-listener read, as a step of the sheet. Ask the automated
   reader (Gemini through the relay, cap USD 1 a unit) to listen as a
   Gulf Arabic listener: rhythm and stress, how each number is read,
   the brand name, anything that sounds robotic, each scored 1 to 5,
   with the second at which it hears each fault. Write the result as
   "automated read, not a native listener". Never write that a native
   speaker or a person checked it. If the client wants a person's ear,
   name it as the client's own step; the client releases (4a).
9. Record the sheet: script, voice id, model, attempts, transcript
   diff, scores, cost. Never tell a client a native speaker checked it.

## Sync model, speaker and limits (read 2026-12-11)

Source: `docs/benchmarks/makers/finish-sync.md`; no paid call (4cy).

- Hard shot (hands, microphone, scarf, side or over-shoulder view):
  `sync-3`, which takes the whole shot at once. `lipsync-2` and
  `lipsync-2-pro` work in independent 2-second chunks, so a long take
  can drift between chunks: keep them for plain front-facing heads.
- Speaker: never let it guess. Use `auto_detect`, or `coordinates`
  with a `frame_number` to point at the face (a still with several
  faces needs frame 0), or `segments` with `lipsync` false where the
  wrong face is on show. Fall-back: crop to one face, or cut away.
- Cost: per output frame, so the per-second price holds at 25 fps
  only. A 20 s clip at 25 fps is about USD 2.14 to 2.66 on `sync-3`
  and USD 0.80 to 1.00 on `lipsync-2`. Run the Estimate Cost call
  first, with `duration` and `fps`.
- `NO_OP` (nothing synced, output equals input): lip sync is not
  charged, but speech made from text and dubbing are. Before 17
  December 2026 such jobs end `COMPLETED`; whether those are billed
  is not found: read Get Generation Costs. Retry with the same
  `Idempotency-Key` returns the same job; fix the input, new key.
- Refuse: animals and non-human faces; faces too small; a mouth
  hidden; no real speaking motion (`lipsync-2` and `-pro`). Profile
  views are fair on `sync-3` only; check the face size and angle on
  the free still first, and choose a front view when in doubt (4eb).
- Plan length: 1 minute on Hobbyist, which also watermarks.

## Decision points

- The line is a price, name or figure: spoken figure checked in the
  transcript, or the line goes to a cut-away with on-screen text.
- Two attempts fail the mouth check: change shape (voice-over, back of
  head, hands busy), not the prompt.
- A clip over the model's limit: refuse; plan cut-aways.

## Quality gate

Script signed; clips within the model limit; transcript equal; mouth,
teeth, hands each 4 or more; attested-usage sheet for Arabic; the
cost recorded. Arabic mouth shapes have no public sample, so the route
is offered as a risk the plan names, not a promise; the first paid clip
is the real one, and a second needs a named cause and fix (lesson, 4dt).

## Failure modes

- Teeth drift or mouth stretch in long clips: clip too long.
- Wrong accent: the voice sample sets it on v4; change the voice.
- Dialect phrase with fewer than two dated sources: replace it.
- Bounce mode plays the clip backwards.

## Effort

Two hours for one speaker, one script, two languages.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
