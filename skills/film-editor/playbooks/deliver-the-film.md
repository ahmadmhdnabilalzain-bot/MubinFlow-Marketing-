# Playbook: deliver the film

Verified: 2026-12-14

## Trigger

The passes are in and conformed. The film goes to review: the
`quality-reviewer`, the `social-media-manager`, the `arabic-editor`,
then the `creative-director`. Template:
[video-deliverable](../templates/video-deliverable.md).
The checks of a finished video are in the final check file of the
[video-editing](../../video-editing/SKILL.md) pack; your own
[final film audit](../checklists/final-film-audit.md) adds what a
generated film needs.

## Inputs

The signed `rough-cut`; `grade-pass`, `sound-pass`, `composite-pass`;
the plan's destinations; the rights and AI-use records; the cost.

## Steps

1. Export each destination from the finishing engine with the
   delivery sheet's settings; draft-engine renders are not delivered
   [S19]. Probe each file: size, rate, duration, loudness, true peak,
   bytes. Done when each file has a row. A destination is a page of the
   client's website or a social feed or ad; a screen order is refused
   (5di).
2. Name each file by the creative pattern of the plan; the version token
   is destination and language. Done when a script, not a hand, has
   named them.
3. Run the [final film audit](../checklists/final-film-audit.md) and the
   final check. Each item gets one of: pass, fail, not checked, viewer
   confirmed, held for machine check, automated check, not applicable, with
   its evidence. Done when no item is blank. A13 and any sensitive
   sequence are read from the video note (4or, 4ox).
4. Fix what failed in order of cost; re-run the items touched.
5. Score as the maker on the scoring sheet of the
   [video-editing](../../video-editing/SKILL.md) pack; the recorded score is
   the Director's.
6. Rights and AI use: one row per music track, font, clip, person and
   place; each generated part with provider, model and step; the
   disclosure each destination needs. Content Credentials are a C2PA
   manifest [S10]; a re-encode can drop it, so read the exported file
   for the manifest and write the result, or `not checked`.
7. Cost: the piece's record; estimate and actual; a cost over twice
   the estimate needs the managing director's release, taken to the
   Creative Director first.
8. List what must still pass: the attested-usage check on the Arabic lettering
   and voice, claim sense; the final listen is `not checked` (a read-back
   is not a listen).
9. Fill the template; submit to the reviewers in order.

## Decision points

- A fail you cannot fix inside the plan: stop and tell the Director; do
  not add a paid step.
- Someone asks to send a draft to the client: a draft (`draft: true`) is
  never the file delivered. You never show the client anything: a draft
  goes to the reviewers and the Director, labelled; the `account-manager`
  alone shows the client a signed document, and whatever goes to real
  people waits for the client's release.
- The client's own words (a note on a film, a complaint) go to
  `account-manager`, reason `other`, summary "Client's words:".
- A measurement and the viewer disagree: the measurement wins; write both.
- A reviewer says change: it is a new version of the film's pass or cut
  by class ([change after lock](change-after-lock.md)).

## Quality gate

Each destination has a probed, named file; no check blank; all held
items listed.

## Output

A `video-deliverable`, in review, then signed off.

## Failure modes

- The review copy with burned timecode delivered.
- A pass written for an item with no measure.
- Hand-named files.

## Effort

Two hours for a film with three destinations.

## Choosing

- **A draft for review** fits the reviewers and the Director, labelled;
  it is never the delivered file or shown to the client by you. What goes
  to real people waits for the client's release.
- **Stop and tell the Director** fits a fail that cannot be fixed in the
  plan; adding a paid step alone is rejected.
- **The measurement wins** fits a disagreement between a meter and a
  viewer; write both in the note.
- **A new version by class** fits a reviewer's change: a pass change
  re-runs that pass only, a picture change is a new rough cut (see
  [change after lock](change-after-lock.md)).
- **Review order**: quality reviewer, social media, Arabic editor, then
  Director; the Arabic editor sees every Arabic line before release.
