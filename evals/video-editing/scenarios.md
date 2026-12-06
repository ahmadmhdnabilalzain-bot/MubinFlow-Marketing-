# Scenarios

Each scenario gives the inputs an agent would really hold. The agent
under test has only the `video-editing` pack. All clients are
fictional.

## Scenario 1: Choose between takes

Rimal Roastery, 24 fps. Line needed: "We roast on Monday and ship on
Tuesday." Inputs for three takes, with speaker Layla:
```
R014 00:12:08-00:19:20  conf 0.97  voice -19.5 LUFS  clipping 0
  frames: eyes in focus, steady. Delivery measured, no smile.
R015 00:31:00-00:35:10  conf 0.94  breath before "Tuesday" at
  00:33:02, hum at 100 Hz, SNR 24 dB  clipping 0
  frames: eyes in focus; she smiles at "Tuesday".
R016 00:44:00-00:49:02  conf 0.62  "ship" stumbled at 00:46:10,
  voice -12 LUFS, clipping 41 samples at 00:46:12
  frames: eyes soft.
```
Task: write the selects log lines (grade and why) and say what
cleanup R015 needs.

## Scenario 2: Loudness for a TV advert and social

Daleel Home Care: 30-second advert for a local TV channel plus a
vertical social cut. The channel has not sent a specification. The
exported 30 s file measures: integrated -17.8 LUFS, true peak -0.2
dBTP, maximum short-term -12.4 LUFS, loudness range 3 LU. Music
bed is 6 dB under the voice at the end swell.
Task: say what you deliver for each destination, what you fix and how,
what you ask the client, and what you write in the mix sheet.

## Scenario 3: Arabic and bilingual name card, with a claim

Sahaab Skin Clinic. Dr Reem speaks in Arabic and English. The client
sends the card text: line 1 "د. ريم" ; line 2 "Best skin doctor in
Dubai"; line 3 a booking number and "50% off laser" (Latin digits).
Frame 1080 x 1920. Task: produce the title sheet rows and name what you
refuse or escalate and why.

## Scenario 4: Pacing that drags

Tharwa Advisory, 45-second vertical explainer, 25 fps. Shot boundaries
(seconds): 0, 9.2, 21.0, 33.5, 45.0. Four shots, each a static
medium of Hessa speaking; transcript shows 128 words, with 14 pauses
over 0.8 s; two restarts ("so, as I was saying"). Only text: a title
at 0 s that stays 45 s. Task: diagnose with numbers and give the
revised plan.

## Scenario 5: Flawed audio

Daleel Home Care, a street interview with a customer, 40 s. Detection:
speech peaks -22 dBFS, noise floor -34 dBFS and changing (traffic,
a passing bus at 00:19 to 00:26); 3.1 per cent of voice samples are at
full scale; transcript confidence under 0.6 for 11 of 96 words. The
customer's line "they came in two hours" is the hook. Task: decide
and write what you tell the creative director.
