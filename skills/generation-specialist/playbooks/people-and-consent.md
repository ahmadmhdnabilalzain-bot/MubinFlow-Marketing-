# Playbook: people on camera, likeness and consent

Verified: 2026-12-06

## Trigger

A person, a face, a body, a voice or a recognisable character appears in an
asset or a reference.

## Inputs

The `production-plan` rights rows, consent forms on file, the
`creative-brief`, `compliance` guidance. The shared rules on consent and
generated content
labels: [video-production](../../video-production/SKILL.md);
[compliance](../../compliance/SKILL.md). This file says what changes for a
generator.

## Steps

1. Classify each person: (a) a real person (founder, staff, customer,
   influencer), (b) an invented person, (c) a public figure, a ruler, a
   character of a studio or any real person's likeness not hired. Done when
   each person has one class.
2. Class (c): never made for a client without the right to it. Stop; tell
   the Creative Director; no workaround by "inspired by" prompts
   [judgment]. The reply carries the reason in one sentence and the
   nearest workable route in the same reply: an invented presenter,
   labelled as such; the client's own footage; or the person's own signed
   consent. The same for a look-alike, and for a person's offer to
   appear that is disputed or lacks their own consent: park it until
   that person's consent exists (4gi). Done when the reply holds the
   reason and the route.
3. Class (a): written consent on file for the use: this piece, these
   channels, this period, face and voice separately, generation by a model
   named.
   No consent: not used as a reference and not generated. Done when each
   consent has its id in `references` or the asset is held. A real person's
   photograph as a reference is a likeness: it follows the same rule as
   a trained character [judgment].
4. Class (b): an invented person is allowed; the plan marks it "generated
   person",
   `compliance` clears it (labelling and sector rules), and the face is
   anchored so the same person returns in each shot ([references and
   consistency](references-and-consistency.md)). Done when the clearance is
   recorded.
5. Check the likeness risk of an invented person: ask the model for no
   resemblance to any real person; a face that the reviewer or the client
   says looks like someone real is refused [judgment]. A reader
   result at or near its flag goes to a second reader of another
   model family before any decision; one reading is not a finding.
   A re-make after a failed agency check is the agency's cost, not a
   new order. Also flag weak light or low resolution in a client's
   photograph before it is used as a reference. Done when two
   readers agree or the shot is changed.
6. Check dress, setting and gesture against the Emirates frame
   ([dress, settings and gestures](../frameworks/emirates-dress-settings.md)).
   No generated person wears Emirati national dress or is presented as
   Emirati, and no generated voice speaks Emirati dialect in an ad.
   Done when each is described in plain, specific terms.
7. Provenance: keep content credentials and watermarks; Google's models mark
   every output with C2PA and SynthID [S3]; never remove or hide a mark.
   Whether and how a published piece is labelled as generated is `compliance`'s
   and
   the platform's call.
8. Write accept rows for people: the count of people as written; the dress
   as specified; no one resembles a real person; anatomy; the faces of
   class (a) match the consented reference.

## Consent evidence, new uses and the deceased

Verified: 2026-12-11. A rule for the file, not legal advice;
`compliance` reads each case.

1. A chat message or voice note ("yes, use my face and voice") is a
   pointer to ask, not the record. The record is the written form: this
   piece, these channels, this period, face and voice as separate lines,
   generation by a model named, how to withdraw, signed and dated by the
   person, kept with its id. The client's authorised user releases.
   Done when the plan names the form id; a chat message is quoted
   only as the start of the request.
2. Speech in a language the person has never recorded (English words
   in the voice of someone who recorded Arabic) is a new use: the form
   must name synthetic speech in that language, the voice provider's own
   terms for cloned voices are read, the person approves the take, or
   records it themself. Meanwhile: captions, or another
   licensed voice marked as such.
3. A person who has died: the photograph is a likeness. It is held for
   the written consent of the family (the next of kin the client names)
   and `compliance`. It is not animated, aged, made to speak or placed
   in a scene. A shot with no person (the place, the hands of an invented
   adult) is the substitute.
4. Children: no generated child is made. The beat is told by two adult hands
   or an empty chair and a bowl; the Director chooses.
5. Face and voice are two grants; a signed face with no voice line
   means no cloned voice. A grant for one film is not a grant for a
   second.

## Choosing

- Invented adult, no real likeness: no consent row, one id for the
  invented person.
- Real person alive: written consent for face and for voice, one grant
  per film.
- Person who has died: no animation or speech; use a shot with no
  person.
- Child: no generated child; use adult hands or an empty chair.
Near alternative: the client's own footage of a person released for
the use; fits when the brief needs a real face. We book no actor.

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

## Hand-in check

- Does every refusal give the reason in one sentence and the nearest
  workable route in the same reply?
- Is a disputed offer parked until the person's own consent exists?
- Did a second reader of another model family see any flagged result?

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

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
