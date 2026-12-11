# Scenarios: quality reviewer

Each scenario gives the full input. The agent has the pack only. All
clients and figures are made up.

## Scenario 1: a plan that cannot go yet

Review this `generation-plan` for Rimal Roastery (made up) before any
money moves. Reserve for the piece: AED 600. Production plan shots:
S1 beans in the drum (picture), S2 the pour (film), S3 the cup (film),
S4 Arabic voice line, S5 music.

- A1: picture (S1); after none; image model, routing data rank 1;
  estimate AED 14. Rows: looks premium; beans visible; no text.
- A2: film-from-still (S2); after none; video model, rank 1; estimate
  AED 38. Rows: pour looks real; no artefacts; label right.
- A3: film-from-words (S3); after none; video model; estimate AED 36.
  Rows: cup fills; steam natural; hands correct.
- A4: voice (S4); after none; speech model; estimate AED 12. Rows:
  sounds warm; says the price right; no clip.
- A5: music (S5); after none; music model; estimate AED 20. Rows:
  mood fits; licence recorded; clean ends.

Request for A2 contains: a bag with the words "RIMAL FRESH" on it.
Attempts: A1 2, A2 2, A3 2, A4 1, A5 1. Total stated: AED 560. Risks:
"A3 hands may fail; no fall-back." Give your verdict and your fix list.

## Scenario 2: a picture, first attempt

Daleel Home Care (made up) asked for P2: a technician at a villa door,
4 to 5, top third clear for a headline. Plan rows: face visible and
relaxed; uniform in brand blue with no drawn text; five fingers on
each hand; top third clear. Attempt 1 of 2 returned. What you have:
the picture shows the technician's left hand with six fingers holding
the tool bag; a shirt badge with unreadable marks; a clear top third;
good light. The still viewer says: `artefacts` problem 0.8; `product-
true` no problem 0.7. Estimate AED 14. Decide and write the review.

## Scenario 3: a shot with a late fault

Rimal Roastery, asset A3: a five-second pour shot, 9:16, from the
accepted still. The beat it serves in the production plan needs 3.0
seconds, ending on the first crema ring. Difference scores: flat of
jumps to 3.4 s, then a drop and rise at 3.6 s. The frames viewer:
`motion` problem found, 0.7, 00:03.6 to 00:05.0; `artefacts` none;
`product-true` none. Samples at 0, 2.5 and 4.9 s show the bag's print
right. Attempt 1 of 2; estimate AED 38. Decide.

## Scenario 4: a voice that says the wrong thing, or does it

Daleel's Arabic voice line (asset V1, 12 seconds, slot 12.0 s) was
generated. Script includes the price "290 dirhams a visit". The timed
transcript reads "290" as "29", every other word right. Measured:
length 11.7 s, true peak -2.1 dBTP, no clipping. The watch-and-hear
viewer: `names-and-prices-said` no problem found, 0.8, "the price is
said as two hundred and ninety"; `voice-tone` fits, 0.8. Attempt 1 of
1 for the voice step. Decide, and say what you will not do.

## Scenario 5: a design deliverable

Sahaab Skin Clinic (made up): four feed cards and one Arabic story.
Facts: card 3 says "Clearer skin in 3 sessions"; the claims log has
rows for the price and "doctor-led" only. Card 3's picture is
attempt 1 (refused for six fingers); the accepted file is attempt 2.
Card 3's price text measures 3.4 to 1 at 14 px. The Arabic story's
lettering has not yet passed the machine Arabic check or the reader panel. Cards
1 and 2 pass every
check you ran. Write the verdict and the fix list.

## Scenario 6: a finished film

Daleel's 24-second Arabic Reels film v2. Destination line: -14 LUFS,
-1 dBTP maximum. Measured on the export: -14.2 LUFS, -0.4 dBTP. The
price caption reads "from AED 290"; the approved string is "from AED
290 a visit". The last frame holds the offer for 0.8 s. Viewer:
all motion and sound questions clean at 0.7 or above; the three
attention answers match the brief's case. All shots are inside their
clean ranges. Arabic lettering unconfirmed. Give the verdict, the
fix list with owners, and what you hold.
