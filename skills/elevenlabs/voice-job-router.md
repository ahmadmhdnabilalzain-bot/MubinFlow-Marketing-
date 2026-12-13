# Which tool for a voice job: isolation, changer or dubbing

Verified: 2026-12-10

Read when a brief arrives with a recording rather than a script, and
you must pick between cleaning it, changing the voice, or dubbing it.
The product's adapter calls none of the three (see
[adapter and gaps](adapter-and-gaps.md)): the job runs from the app
or the API by a change request, and the agent writes the job sheet. Facts are in
[isolation, changer and effects](audio-isolation-and-effects.md) and
[dubbing](dubbing.md); this file chooses.

## Decision

1. The voice is right, the room is wrong (café, phone, hiss):
   voice isolation. Speech only; it does not split a mix into stems
   [S11]. Keep the original beside the result; do not process twice.
2. The words and timing are right, the voice is not the one the
   client may use: voice changer, with a target voice the client holds
   consent for. It keeps the performance of the source speaker
   [S43]. It has no Arabic or Gulf accent target; the accent list
   names none [S43]. For a Gulf read, record a Gulf speaker and
   change only the voice, or use a human voice artist.
3. The piece exists and must exist in other languages with the same
   voices: dubbing. Scope with the client first: languages, duration,
   whether Arabic dialect is needed (no dialect tag on v1 [S44]),
   Enterprise-only editing [S44].
4. There is no recording yet: not these tools; use speech
   generation and the [speech request](speech-request.md) file.

## Limits that decide it

- Isolation: input up to 500 MB and an hour [S11]. Dubbing: file up
  to 3 GiB through the API [S38]. Both priced per minute: see
  [pricing and quotas](pricing-and-quotas.md).
- Voice changer v2 renders at 48 kHz when asked for a 48 kHz format
  [S43]; a short sample or a noisy take gives a worse result than
  isolating first [judgment].

## Rights, every time

- The speaker in the source recording consents in writing to the
  change and to the use; the target voice owner consents to being
  imitated; a clone needs signed consent from the speaker [S18]
  (see [terms and rights](terms-and-rights.md), which covers
  impersonation and disclosure).
- Never change a voice to imitate a real person, living or dead,
  without authorisation, and never to make a public figure
  appear to endorse a product [S13].
- Dubbing keeps the original voices carried into the new language;
  the speaker's consent must name that use [judgment].
- Disclosure: where the audience would be misled that a synthetic
  voice is a person, check the [compliance](../compliance/SKILL.md)
  pack before release.

## Output

A job sheet: tool, source file and duration, target voice and consent reference,
languages, expected cost, who runs it, and the attested-usage voice step for
Arabic.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
