# Calibration of the `picture` kit (16 Dec)

Kit `picture`, 17 files, about 27k tokens of system text (30k in with
the picture and task). Model gemini-4-carbon through the relay. The
business read sent is `business-read-site-v3.md` (from the site-v3
picture plan), with one clause removed: the sentence that says round 0
"made this error", because it states the owner's verdict. The read
still says "not a luxury object" and bans gold on black as luxury, so
this tests kit and read together, not the kit alone. The task did not
say which picture was rejected or why.

## Results

- A1 (round 0): decline. The model's five-second read: luxury
  architectural lighting, hardware or a vague consultancy, "rather than
  live B2B software". Deciding criterion: brief fit and category truth;
  the product is hidden behind a gold-on-black sculpture of blank
  boxes, with no interface and no task. It also named gold on black,
  no Arabic or RTL, unreadable at phone width, and stock AI-tech
  floating glass. This is the right reason: the owner rejected A1 as a
  luxury object with nothing about technology.
- R1: decline. Five-second read: mall signage hardware or wireframe
  template kits, not AI agent software. Deciding criterion: brief fit
  and task: both screens are wordless grey bars, no named job, and the
  freestanding kiosk form reads as out-of-home screens. It also found
  background slabs not matching six waiting sectors (it counted ten; I
  see about eight, some hidden), phone legibility, and no bilingual
  state. Each note says whether it belongs in the scene or layout or in
  the picture model. I agree with the kiosk and wordless-screen
  findings from looking at the picture; I have not seen the owner's
  view of R1.
- Both answers used the new `sector-technology` rules (real product,
  task, example data, swap test) and the picture-model split.

## Cost

| Call | Tokens in | Tokens out | Cost |
| --- | --- | --- | --- |
| A1 | 29,999 | 941 | USD 0.1388 |
| R1 | 29,999 | 1,069 | USD 0.1414 |
| Total | | | USD 0.2802 |

Cap USD 2.00; no other Gemini call was made. Full answers:
`calibration-a1.md` and `calibration-r1.md`.
