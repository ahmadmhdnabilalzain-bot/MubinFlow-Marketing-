# Which tool for a voice job: isolation, changer or dubbing

Verified: 2026-12-14

Read when a brief arrives with a recording rather than a script, and
you must pick between cleaning it, changing the voice, or dubbing it.
The product's code now holds all three (see
[adapter and gaps](adapter-and-gaps.md)): the job runs through the
router from a file by reference, and the agent writes the job sheet.
Facts are in
[isolation, changer and effects](audio-isolation-and-effects.md) and
[dubbing](dubbing.md); this file chooses.

## Decision

1. The voice is right, the room is wrong (café, phone, hiss):
   voice isolation. Speech only; it does not split a mix into stems
   [S11]. Keep the original beside the result; do not process twice.
2. The words and timing are right, the voice is not the one the
   client may use: voice changer, with a designed or library target voice that
   imitates no real person. It keeps the performance of the source speaker
   [S43]. It has no Arabic or Gulf accent target; the accent list
   names none [S43]. For a Gulf read, the client may supply its own
   speaker's recording; we make no generated Emirati-dialect voice in an
   ad.
3. The piece exists and must exist in other languages with the same
   voices: dubbing. Scope with the client first: languages, duration,
   whether Arabic dialect is needed (no dialect tag on v1 [S44]),
   Enterprise-only editing [S44].
4. There is no recording yet: not these tools; use speech
   generation and the [speech request](speech-request.md) file.

## Choosing, by brief

- A founder's phone-recorded testimonial, hiss and traffic, voice
  approved for use: isolation; not the changer, since the voice is
  right; not dubbing, since no new language is asked.
- A voice-over made by a staff member that must sound like the
  client's approved brand voice: voice changer with the approved designed or
  library brand voice, never a real person's; not speech generation, because
  the staff member's timing and
  emphasis are what the client approved.
- A finished 40-second ad with designed or library voices, needed in Hindi and
  Urdu: dubbing, scoped first (minutes times languages), with a
  transcript check per language; not three re-records.
- A script with no recording: speech generation in MSA; an Emirati
  accent only from the client's own speaker, since neither isolation nor
  the changer gives one.
- A recording with music under it: isolation keeps speech only, so
  the music is lost; if the music matters, ask for the clean stems.
- Order when two apply: isolate first, then change or dub; never
  dub a noisy file.

## Limits that decide it

- Isolation: input up to 500 MB and an hour [S11]. Dubbing: file up
  to 3 GiB through the API [S38]. Both priced per minute: see
  [pricing and quotas](pricing-and-quotas.md).
- Voice changer v2 renders at 48 kHz when asked for a 48 kHz format
  [S43]; a short sample or a noisy take gives a worse result than
  isolating first [judgment].

## Rights, every time

- The speaker in the source recording consents in writing to the
  change and to the use; the target voice is designed or library; no real
  person's voice is cloned or imitated, consent or not [S18]
  (see [terms and rights](terms-and-rights.md), which covers
  impersonation and disclosure).
- Never change a voice to imitate a real person, living or dead, and never to
  make a public figure
  appear to endorse a product [S13].
- Dubbing that carries a real speaker's voice into another language is a clone:
  not used [judgment].
- Disclosure: where the audience would be misled that a synthetic
  voice is a person, check the [compliance](../compliance/SKILL.md)
  pack before release.

## Output

A job sheet: tool, source file and duration, target voice and consent reference,
languages, expected cost, who runs it, and the attested-usage voice step for
Arabic.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Traps

- Routing a recording with music under it to a voice changer: it
  keeps the music artefacts; isolate first.
- Dubbing when only captions were wanted: USD 2.20 a minute a
  language against transcription at USD 0.20 an hour [S17400].
- Sending a rights question as an audio question: consent comes
  first, see [terms and rights](terms-and-rights.md).
- Choosing Flash for long Arabic copy to save cost: half price,
  weaker reading of numbers [S17407].
