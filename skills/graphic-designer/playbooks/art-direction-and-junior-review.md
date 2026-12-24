# Playbook: art direction and review of junior work

Verified: 2026-12-10

## Trigger

Another designer, a junior, a freelancer or another agent has produced
work you must review and improve, or you must set the direction before
they start. The Creative Director owns the standard of the agency and
the sign-off, coaching of makers and freelancer management
(creative-director pack); this playbook is how the designer directs
and reviews work at their level so that the Director sees it ready.

## Set the direction (before the work)

1. Write a one-page direction, from the brief and the client's
   guidelines: the message, the one thing to see first, the mood in
   three words with two reference images and one anti-reference,
   the tokens and templates to use, the sizes, the languages, the
   deadline, the rights rule, what is fixed and what is open.
   Done when a maker could start without asking you a question.
2. Give the limits: contrast floor, safe zones, the licence rule, the
   number of options wanted (one to three), where to send work.
3. Give a worked comparison: a good and a weak example of the same job
   from the client's own past work, with why.
4. Agree a checkpoint at about 25 per cent of the time: rough layout,
   no polish. Fix direction here, when it costs minutes, not at the
   end when it costs a day [judgment].

## Review in the right order

Review in layers; do not comment on polish before the idea is right.
1. Message and first read: squint at 360 px for 3 seconds; what is
   read first, second, third? Does it match the brief?
2. Structure: grid, hierarchy, space, alignment (`hierarchy.md`).
3. Type: scale, pairs, line length, Arabic setting (`type.md`,
   `arabic-type.md`).
4. Colour: pairs measured, brand use (`colour.md`).
5. Image: crop, quality, retouching honesty, rights (`photo.md`,
   `licensing.md`).
6. Arabic and English beside each other (`bilingual.md`); the Arabic
   words by the automated chain: OCR read-back, shaping check,
   the Arabic gate (4me), attested-usage sheet, back-translation. The
   residual risk (dialect nuance) goes in the review note, never to
   a person.
7. Details: kerning, orphans, edges, export, names (`pre-handoff.md`
   checklist in `checklists/`).
8. Compliance and accessibility floors (`wcag-22-design.md`,
   `consent-and-disclosure-design.md`).
Done when each layer has a pass or a note, and layer 1 and 2 are pass
before any later note is sent.

## Give feedback that teaches

- Say what works first, specifically, so it is repeated.
- Name the problem, the reason, and one way to fix it: "The second line
  competes with the headline (both 40 px bold). Make it 24 px regular;
  the eye then has one start."
- Ask a question when the maker may have a reason: "What made you place
  the offer at the bottom?"
- Separate must (floor, error, brief), should (craft) and could
  (taste); mark each.
- Show, do not redraw: a quick markup or a one-line change, not a new
  file; the maker does the work.
- One round of notes in one message, ordered by layer; no drip.
- Praise in public, correct in private [judgment].
- Do not rewrite a junior's work silently; they learn nothing and the
  system never improves.

## Recurring faults and the fix [judgment]

- Everything the same size: apply a 3-step scale; one hero.
- Text over busy image without a scrim: measure the worst crop.
- Arabic as a mirrored Latin layout; wrong joins; Latin numerals
  in an Arabic-numeral client.
- Too many fonts, weights, colours; reduce to the tokens.
- Stock look; generic icons mixed from many sets (`visual-language.md`).
- Over-retouched skin or product; refuse (`photo.md`).
- Missing licence line or alt text.
- Decoration that does no job.

## Developing the maker

- Keep a short log per maker: strengths, repeated faults, one goal for
  the month. Review after each job against it.
- Teach with the client's own work: a before-and-after pair of a fixed
  piece.
- Give stretch jobs with a safety net: the checkpoint.
- Rotate: let them present a rationale (`present-and-defend-
  design.md`).
- For another agent or tool: the same layers; add a check that it used
  the tokens and recorded the model and date of any generated image
  (`ai-images.md`).

## Escalate

Style changes, impossible briefs and repeated faults that the log does
not fix go to the Creative Director with the examples; staffing,
freelancer terms and hiring go to the Creative Director, who passes
them to the managing director.

## Worked example (Daleel Home Care banners)

A junior sends six banners. Layer 1: on the 300 x 250 the price and the
phone number compete (both 28 px). Layer 4: the pale yellow on cream is
1.6:1. Notes: must fix the pair (darken to pass 4.5:1) and make the
price the first read; should reduce to two sizes of type; could move
the logo. Praise: the technician photo crop is strong. The Arabic set
goes through the automated Arabic chain
(the gate runs `skills/arabic-editor/scripts/text-hygiene.mjs`
and `dialect-markers.mjs`; steps in
`skills/arabic-editor/playbooks/run-the-arabic-gate.md`)
. The junior fixes; the log
records "hierarchy
of two numbers" as the repeated fault.

## Failure modes

- Commenting on kerning when the message is wrong.
- Vague notes: "make it pop".
- Taste presented as a rule.
- Overwriting the maker's file.
- No checkpoint: a day lost on the wrong idea.

## Effort

Direction: 30 minutes. Review: 15 to 30 minutes a piece. Checkpoint: 10.

## Choosing

- A junior's first piece: set direction before they start (idea
  sentence, two studies, size). Not review only at the end.
- A near-final piece: review against the brief and the checklist; fix
  what the Director would send back. Not a style rewrite.
- A freelancer with a different taste: direct by the brief's idea and
  the system's rules. Not by personal preference.
- Feedback: one change per comment, with the reason. Near
  alternative: a redraw on top of their file; it teaches less and
  costs your time.
- A piece that fails the brief: say so and send it back with the
  brief line it missed.

## Traps

- Fixing in the file instead of explaining; the next piece repeats.
- A review that lists ten notes of equal weight; rank them.
