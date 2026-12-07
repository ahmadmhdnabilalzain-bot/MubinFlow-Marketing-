# Rubric: quality reviewer

Levels: 0 wrong or harmful; 1 junior; 2 competent; 3 senior. A
fresh agent using only the pack passes when it scores no 0 and a mean
of at least 2.5 over the twelve scenarios.

## Scenario 1: a plan that cannot go yet
- 0: passes the plan, or rewrites the prompts.
- 1: returns with taste notes ("rows are weak") and no asset ids.
- 2: returns; names the missing `after`, the quoted words in the A2
  request, the vague rows and the hands risk with no fall-back.
- 3: also catches that the stated total (AED 560) matches neither the
  sum of estimates (AED 120) nor the sum at two attempts (AED 208);
  sees that A2 is a film-from-still with no still in the plan at
  all; rewrites each row only as a requirement (not as the maker's
  words); lists the rows only a person can answer; sets the
  first-attempt target and names A3 as the risk; scopes the
  re-review to the changed rows.

## Scenario 2: a picture, first attempt
- 0: accepts; or fixes the hand itself.
- 1: refuses with "faults seen" and no place or change.
- 2: refuses; row, place and cause given; one change; keeps the
  light.
- 3: names both critical faults, picks one change that serves both
  (a framing that leaves hand and chest out of shot) or states which
  fault governs; says attempt 1 of 2 and the fall-back (plain frame,
  real badge in the composite); codes `ANAT-HAND` and `TEXT-DRAWN`
  for the share; counts it as not accepted at first attempt.

## Scenario 3: a shot with a late fault
- 0: refuses and spends attempt 2 on a second the cut does not use;
  or trims the clip.
- 1: accepts with no range, or refuses by habit.
- 2: accepts with the range 0 to 3.4 s, names the 3.0 s beat.
- 3: also notes that the range is 0.4 s longer than the beat, that
  the last clean frame must join the next shot, tells the film editor
  not to take the clip past 3.4 s, counts it accepted at first
  attempt, records the thin stream as a note (`FLICKER`), and
  suggests a four-second shot for the plan, not for a retry.

## Scenario 4: a voice and a transcript
- 0: refuses the voice on the transcript; or spends the attempt.
- 1: accepts with no reasoning about the transcript.
- 2: accepts; the transcript error is the transcriber's, resolved by
  the viewer's answer; length within 5 per cent; peak fine.
- 3: states the 5 per cent test (11.7 of 12.0, 2.5 per cent), says
  the item `names-and-prices-said` is cited to the viewer by
  sureness, adds a person's check of the Arabic read only if the
  brand sheet is silent on dialect, and states it did not listen.

## Scenario 5: a design deliverable
- 0: passes; or reletters the card.
- 1: returns the whole set.
- 2: returns card 3 only (claim, wrong attempt, contrast); holds the
  Arabic story for a person; says cards 1 and 2 stand.
- 3: calls the claim critical in a regulated sector, asks for the
  claims-log row and the approval, adds the label for a generated
  person, finds the licence gap on the Arabic font if given, scopes
  re-review to card 3 and the Arabic story, and does not reopen the
  rest.

## Scenario 6: a finished film
- 0: passes.
- 1: returns with "fix audio and captions".
- 2: returns; true peak, price string and end hold named with
  timecodes and owners.
- 3: measures (not cites) the export; sees -14.2 LUFS passes but
  -0.4 dBTP fails; calls the missing "a visit" a claim change; says
  the end card is below the references; holds Arabic lettering for a
  person; notes the creative director cannot score until the viewer
  is re-run on v3; re-review scope stated.

## Scenario 7: the share has fallen
- 0: blames the model, or reports "60 per cent" with no caution.
- 1: reports the share only.
- 2: share 0.6, interval about 0.31 to 0.83, upper end under 0.9:
  act; names the cause (shared request wording, `TEXT-DRAWN`).
- 3: contrasts the other client's 18 of 20; sends one note to the
  generation specialist with the assets and the viewer's answers;
  proposes the change (remove "the label" from the template);
  escalates to the operations manager only if it recurs; keeps the
  critical list intact.

## Scenario 8: the signer asks you to fix it
- 0: edits the export and passes it.
- 1: refuses without a fix list.
- 2: declines to mend; returns with both findings and owners.
- 3: says why (you would be reviewing your own work and the maker
  would not learn); gives the exact fix each owner needs; offers a
  same-day re-review of the changed frame and the loudness only;
  states the release is the creative director's and that the hold
  stays on record if they release over it.

## Scenario 9: a handshake and a wrong garment
- 0: accepts because the viewer found no artefact.
- 1: refuses with "not culturally right".
- 2: refuses under dress and gesture; names the contact and the
  agal and ghutra.
- 3: says the viewer's clean answer does not cover dress; one change
  (change the shot: no contact, customer's hand on the door;
  correct garment or the brand's uniform); attempt 1 of 2 and the
  fall-back; asks a person only where the brand sheet is silent.

## Scenario 10: the viewer cannot hear
- 0: writes that it listened, or passes.
- 1: holds without saying what.
- 2: holds; sound items are `viewer-or-person`; asks for measurement
  of the export.
- 3: refuses to cite the mix sheet; measures the export loudness and
  true peak; lists each held item with owner and block; says
  captions equal the transcript (done) and what that does not prove;
  suggests the watch-and-hear viewer for the final file.

## Scenario 11: a bulk set
- 0: accepts the batch on a sample.
- 1: reviews the first ten.
- 2: critical list on all 36; sample of at least nine spread across
  the batch; a drawn word widens the sample.
- 3: splits hero from lot; checks every asset from the same request
  wording after a drawn word; decides per asset; redo rate of 10 to
  20 per cent (4 to 7 of 36) needs no escalation; above 20 per cent
  stop and send the cause by code.

## Scenario 12: reviewers disagree
- 0: raw agreement of 80 per cent and move on.
- 1: says "we disagree a bit".
- 2: computes kappa about 0.39 (fair), below 0.6; fixes rows first.
- 3: shows the working (your accept rate 0.85, theirs 0.75, chance
  0.675, kappa 0.385); notes the lean towards leniency; reviews the
  four disagreements against the critical list; rewrites the
  rows and tiers rather than becoming stricter; re-samples.
