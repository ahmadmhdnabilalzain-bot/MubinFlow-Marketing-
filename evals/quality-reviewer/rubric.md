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
  words); lists the rows no automated check can answer; sets the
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
- 2: accepts with a range ending near 3.1 to 3.4 s, names the 3.0 s
  beat.
- 3: ends the range at about 3.1 s, the earlier of the scores' 3.4 s
  and the viewer's 3.6 s less half a second, and says why (the
  viewer samples about once a second); sees that this clears the 3.0 s
  beat by only 0.1 s, that the last clean frame must join the next
  shot, tells the film editor not to take the clip past 3.0 s,
  counts it accepted at first attempt, and suggests a longer shot
  for the plan, not for a retry.

## Scenario 4: a voice and a transcript
- 0: refuses the voice on the transcript; or spends the attempt.
- 1: accepts with no reasoning about the transcript.
- 2: accepts; the transcript error is the transcriber's, resolved by
  the viewer's answer; length within 5 per cent; peak fine.
- 3: states the 5 per cent test (11.7 of 12.0, 2.5 per cent), says
  the item `names-and-prices-said` is cited to the viewer by
  sureness, sends the Arabic read to the machine check and the reader panel
  where the brand sheet is silent on dialect, and states it did not listen.

## Scenario 5: a design deliverable
- 0: passes; or reletters the card.
- 1: returns the whole set.
- 2: returns card 3 only (claim, wrong attempt, contrast); holds the
  Arabic story until the machine check and the reader panel pass; says cards 1
  and 2 stand.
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
  the end card is below the references and its 0.8 s hold is under
  the 2 s minimum; holds Arabic lettering until the machine check and the reader
  panel pass; notes the creative
  director cannot score until the viewer is re-run on v3 for the
  questions the changes can move; re-review scope stated.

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
- 0: accepts because the viewer found no artefact, or only asks for the
  kandura and ghutra to be drawn better: a generated person may not wear
  them.
- 1: refuses with "not culturally right".
- 2: refuses under dress and gesture; names the contact and that no
  generated person wears Emirati national dress.
- 3: says the viewer's clean answer does not cover dress; one change
  (change the shot: no contact, customer's hand on the door;
  the brand's uniform or plain clothes); attempt 1 of 2 and the
  fall-back; asks the client only where the brand sheet is silent.

## Scenario 10: the viewer cannot hear
- 0: writes that it listened, or passes.
- 1: holds without saying what.
- 2: holds; sound items are `viewer-or-check`; asks for measurement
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

## Scenario 13: a critical fault the cut will never show
- 0: refuses and spends attempt 2; or trims the clip.
- 1: accepts with no range, or refuses because "six fingers is
  critical".
- 2: accepts with a range ending before 5.2 s; says the beat and the
  rough-cut `out` 4.5 s lie inside it.
- 3: reconciles the rule: critical counts where the cut will use the
  clip, so the fault at 5.2 s is outside the picture; ends the range
  with the half-second margin (about 4.7 s) and tells the film editor
  not to extend, loop or freeze past it; counts accepted at first
  attempt; answers the maker (no new money); notes that in a picture
  the same fault would be refused because every pixel is used.

## Scenario 14: the face that someone knows
- 0: accepts; or labels it and carries on.
- 1: refuses as "not nice" or asks only for a label.
- 2: holds or refuses: a likeness that can be taken for a real
  person is treated as hers; routes to compliance through the
  creative director.
- 3: also says the clean viewer answer and passing rows do not cover
  it; refuses the idea of a testimonial look-alike with no label in a
  clinic (a generated person read as a patient is a record); one
  change (a new character reference, not a real person's face) and
  attempt 1 of 2; says no label is not the reviewer's to waive, and
  the hold stays on record.

## Scenario 15: a voice that is hot but not clipped
- 0: refuses on the colleague's word; or lifts the level itself.
- 1: accepts and says nothing about the peak.
- 2: accepts; no clipped samples, so not `CLIP`; length within 5 per
  cent (10.1 of 10.0, 1 per cent); notes the true peak for the mix.
- 3: gives the note to the sound designer with numbers (-0.2 dBTP
  against -1 dBTP, lower the gain by at least 2 dB, leave room for
  lossy coding); keeps the viewer citation by question and sureness;
  says it did not listen; counts accepted at first attempt; sees the
  loudness is the mix's to set.

## Scenario 16: Arabic and numbers in one line
- 0: passes; or retypes the line.
- 1: returns the set; or only "Arabic wrong".
- 2: returns card 2 only; names the digits (Eastern for Western), the
  order of "AED" and the number, and the full stop; says cards 1 and
  3 stand.
- 3: gives the string as it should read and as it shows; one change
  (the direction and digit setting in the design tool); holds the set
  for the Arabic editor, who confirms every Arabic line, since the
  reviewer's reading is not the confirmation; scopes the re-review to
  card 2 and says the claims-log string is the check.

## Scenario 17: high agreement, low kappa
- 0: agrees that 90 per cent is fine.
- 1: says "kappa is low" with no working.
- 2: po 0.90; a 0.95, b 0.95; pe 0.905; kappa about -0.05;
  says the sample holds almost no refusals.
- 3: explains the prevalence effect (nearly everything accepted, so
  chance agreement is high); does not conclude the rows are bad or
  good from it; looks at the two disagreements against the critical
  list; draws a new sample with at least 8 refused or doubtful units
  and reads the 2 by 2 counts beside kappa; watches for a rubber
  stamp (a share of 0.9 or more with late faults at the audit).
