# Playbook: people on camera, likeness and consent

Verified: 2026-12-06

## Trigger

A person, a face, a body, a voice or a recognisable character appears in an
asset or a reference.

## Inputs

The `production-plan` rights rows, consent forms on file, the
`creative-brief`, `compliance` guidance. The shared rules on consent and AI
labels: [video-production](../../video-production/SKILL.md);
[compliance](../../compliance/SKILL.md). This file says what changes for a
generator.

## Steps

1. Classify each person: (a) a real person (founder, staff, customer,
   influencer), (b) an invented person, (c) a public figure, a ruler, a
   character of a studio or any real person's likeness not hired. Done when
   each person has one class.
2. Class (c): never made for a client without the right to it. Stop; tell
   the Creative Director; no workaround by "inspired by" prompts [judgment].
3. Class (a): written consent on file for the use: this piece, these
   channels, this period, face and voice separately, AI generation named.
   No consent: not used as a reference and not generated. Done when each
   consent has its id in `references` or the asset is held. A real person's
   photograph as a reference is a likeness: it follows the same rule as
   a trained character [S23].
4. Class (b): an invented person is allowed; the plan marks it "AI person",
   `compliance` clears it (labelling and sector rules), and the face is
   anchored so the same person returns in each shot ([references and
   consistency](references-and-consistency.md)). Done when the clearance is
   recorded.
5. Check the likeness risk of an invented person: ask the model for no
   resemblance to any real person; a face that the reviewer or the client
   says looks like someone real is refused [judgment].
6. Check dress, setting and gesture against the Emirates frame
   ([dress, settings and gestures](../frameworks/emirates-dress-settings.md)).
   Done when each is described in plain, specific terms.
7. Provenance: keep content credentials and watermarks; Google's models mark
   every output with C2PA and SynthID [S3]; never remove or hide a mark.
   Whether and how a published piece is labelled as AI is `compliance`'s and
   the platform's call.
8. Write accept rows for people: the count of people as written; the dress
   as specified; no one resembles a real person; anatomy; the faces of
   class (a) match the consented reference.

## Decision points

- The founder wants "a version of me" in Arabic: record or ask for their
  recording; a generated voice and face need explicit consent, and the voice
  stays with the voice provider's own terms [judgment].
- A customer testimonial: never invented as a real customer. An invented
  person speaking as "a customer" is a claim; send to `compliance`.
- A child: not generated and not used in sectors with rules; ask the Creative
  Director [judgment].
- A model refuses a prompt with a face: do not search for a wording that
  passes the filter; see [queues, refusals and limits](queues-and-limits.md).

## Quality gate

Each person has a class; every class (a) has consent with an id; class (b)
has a clearance; no class (c); a provenance mark is intact.

## Output

`references` with consent ids, `risks` for any person asset, accept rows for
people.

## Failure modes

- A staff member's picture used "just as a reference".
- An invented face reused for a second client: a face is anchored per
  client [judgment].
- Treating a moderation refusal as a wording problem.
- Generating a likeness of a rival's spokesperson.

## Effort

Fifteen minutes per person; longer where consent must be sought.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
