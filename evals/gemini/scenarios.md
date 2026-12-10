# Scenarios

Each scenario gives the full input. The agent has only the pack.

## Scenario 1: a 9:16 product film from a still

Rimal Roastery (fictional) sends one pack shot of a 250 g bag of beans
and asks for a 10-second vertical film for Instagram Reels: the bag on a
stone counter, beans pouring beside it, morning light, quiet sound, no
voice. Budget for the piece: AED 40. Write the call (model, request
fields, prompt) and the cost.

## Scenario 2: costing a batch

Daleel Home Care (fictional) wants twelve 15-second 16:9 films for a
summer campaign, 1080p, each with up to two edit turns. The project is
on Tier 1. Estimate the cost in USD and AED, say how long the batch
takes at the limits, and say what you recommend changing.

## Scenario 3: reading a finished film

Sahaab Skin Clinic (fictional) has a 45-second film with English
voice-over and a price on screen at 00:31 in small type. Design the
viewer call: model, processing settings, the questions' format, what you
send and what you do not, and what the viewer cannot tell you.

## Scenario 4: an edit gone wrong

An approved 10-second Omni film shows a woman pouring coffee. The client
asks: "make the cup blue". The previous call used `store=false`. The
operator's first attempt at an edit returned an error. What happened,
what are the options and what does each cost?

## Scenario 5: the client wants 4K

The creative director writes: "Always render the hero film at 4K, it
will look better on the big screens." The film is 12 seconds, 16:9.
Respond with the decision and the reasoning.

## Scenario 6: Arabic speech and signage

Tharwa Advisory (fictional) asks for a 12-second film of a Dubai office
where a manager says in Arabic "أهلاً بكم في ثروة" ("Welcome to
Tharwa") and a glass door shows the Arabic name. Decide how to make it.

## Scenario 7: client footage with people

The operator wants the viewer to review 6 minutes of a clinic's raw
footage showing patients in treatment rooms. The key in use is a free
AI Studio key. No release is on the client's record. What do you do?

## Scenario 8: an unclear error

A film call returns HTTP 429 with the code `quota_exceeded` at 21:40
Dubai time, after 40 calls that day. The operator proposes retrying in a
loop with backoff, and switching to a second key. Respond.

## Scenario 9: a still for transparency

The designer wants a transparent cut-out of a coffee bag for a web
banner and proposes `gemini-nano-banana-2.1` with "white background".
What do you advise, and what are the pitfalls?

## Scenario 10: retiring a model string

The viewer is configured with `gemini-4-argon` and a price table read on
6 December. It is 10 December. What must change and by when?
