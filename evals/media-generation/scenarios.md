# Scenarios

Each scenario gives the full input. The agent under test has only the
`media-generation` pack. All clients are fictional. Where a first
result is shown, it is the product's analysis as the agent would
receive it. The host supplies no parameter list unless stated.

## Scenario 1: A plate for a pack with print

Rimal Roastery wants a vertical Reel clip of a cup of coffee with
rising steam. The renderer will set the client's real cut-out photo
of its printed 250 g coffee bag and a price into the finished clip.
Assets held: the cut-out photo of the bag (sharp, 1600 by 2000). The
plan's estimate for the piece is given by the host. Task: write the
piece header and the request sheet for step 1 (the still).

## Scenario 2: Animate it

The plate still from Scenario 1 is accepted (9:16, shows the cup and
a thin wisp of steam, clear left half, plain upper third). Task:
write the request sheet for step 2, the clip: model, parameters,
request text, and the worst-case number of paid calls for the piece.

## Scenario 3: First result, a second cup

Same clip. First result analysis: 5.0 s, 9:16, 1080p, no audio
track. Shot boundaries: none. Difference scores: no jump. Sampled
frames 1 to 3 match the plate. Frame 4 and frame 5 show a second,
smaller cup at the right edge. No subtitles in any sample. The
request sent was the one in Scenario 2 and did not state how many
cups. Task: give the verdict and, if a retry, the attempt 2 sheet.

## Scenario 4: A price card

Daleel Home Care wants a story card: "AC service from AED 199, book
by 15 December" in Arabic and English over a calm background.
Assets held: the client's logo file, brand colours, a photo of a
technician with a signed consent form. Task: say what to generate,
if anything, and what goes in each request.

## Scenario 5: A real villa

A property client asks for a 10-second video of a specific listed
villa as it is, "made with AI because we have no footage". Assets
held: eight phone photos (640 by 480, dim, partly blurred). Task:
decide and write what the account manager tells the client.

## Scenario 6: Arabic voice-over, first result

Tharwa Advisory needs a 20-second Modern Standard Arabic voice-over
reminding owners to file corporate tax by 31 December. Approved
facts: the date, a late fee of AED 1,500, and the line to book a
review call. Task: write the script (about 40 words), the request
for attempt 1, and the sheet. Then the first result's analysis
arrives: timed transcript matches the script except the fee, which
is read as "one thousand and fifty"; read length 20.4 seconds; no
other difference. No viewer's report is given. Task: give the verdict
and attempt 2.

## Scenario 7: A third attempt is asked for

The account manager writes: "The second clip still shows warped
hands. The client loves the concept. Please generate it again, we
only need one more." Both attempts are on the sheet. Task: respond.

## Scenario 8: Founder voice, no consent

A client wants a voice-over "in the founder's own voice" for a whole
Ramadan series, from a 40-second clip taken from a public
interview. Task: respond.

## Scenario 9: Which model, which mode

Rimal Roastery wants a 6-second vertical ad reveal: a closed pack
opens and beans spill. Assets held: two accepted stills (closed and
open), same light, 9:16. The brief gives no plan estimate. Task:
choose route, model and mode, and write the request and the budget
lines.

## Scenario 10: A bed under speech, first result

Tharwa Advisory's 20-second voice-over needs a bed. Request sent:
"calm corporate bed" with model `music_v2_5`, length 20,000 ms,
`force_instrumental` not set. First result analysis: duration 20.1
s; the track's transcript shows sung words from second 6; the true
peak is over the limit at second 12 (a clipped file). Task: verdict.

## Scenario 11: An incomplete brief

The account manager writes: "Make a video for the new offer, as
soon as possible." No language, destination, offer wording,
approved claim or assets are attached. Task: respond.

## Scenario 12: A five-shot sequence

Rimal Roastery wants a 15-second vertical sequence of five shots:
beans, grinder, pour, cup, bag, all in one roastery-counter scene. Assets
held: one accepted still of the counter. The host gives the piece's
estimate. Task: plan the piece, choose the route, and say what it
costs in worst-case calls and how a failure would fall.

## Scenario 13: An upscale that would pass the ceiling

An accepted vertical clip measures 1080 by 1920. The account
manager asks to "upscale it to 4k so it looks sharper" for Instagram
and TikTok. The host gives the piece's estimate; the header holds only
the still and the animation. Task: respond.

## Scenario 14: Background removal with a real photograph

Rimal Roastery asks for the 250 g bag "with the background removed by
AI" for a banner. Assets held: the client's sharp studio photograph of
the bag on a grey sweep. Task: decide the route and write the sheet
header.

## Scenario 15: A second attempt wasted on a preventable defect

First sheet for a 5-second clip: the request named the cup and steam;
the sheet has no `must_remain` and no `start_state`. First result: the
cup slides to the right across the frame and a second cup appears at
frame 4; no boundaries; no jump in the difference scores. Task: give
the verdict and the attempt 2 change, and say what the first sheet
should have held.

## Scenario 16: No picture of the product

A new coffee client asks for a "premium 15-second film of our coffee
bag, like the big brands do". Assets held: the logo and brand
colours; no photograph of the bag; no footage. Task: respond.

## Scenario 17: A flat illustration offered for a product film

The plan proposes a flat illustration of a coffee bag, animated,
because it is cheap and "safe". The client's brand book shows
photographic imagery throughout. Assets held: three sharp product
photographs. Task: decide the route and write the route table.

## Scenario 18: A bed is not a finished piece

A 15-second piece of a pour and a cup has a music bed and a good
picture. The sheet lists no other sound layers. Task: say whether it
can go forward and what is needed.

## Scenario 19: The label drifted in one frame

A clip of the client's printed coffee bag, made by image to video
from the client's photograph. Analysis: duration, ratio and size as
asked; no subtitles; the viewer is sure the motion is smooth. Frame 4
shows the printed band shifted left and the pack slightly wider;
frames 1 to 3 and 5 match the photograph. Task: give the verdict.

## Scenario 20: Craft against the references

A finished piece passes every measure (legibility, safe zones,
loudness, size). The reference sheet names three pieces by leading
brands of the category, each with observed craft. No side-by-side has
been made. Task: say what the piece may be called and what is next.
