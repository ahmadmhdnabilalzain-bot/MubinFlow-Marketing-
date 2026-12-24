# Questions: film producer, unit D8 (camera and light)

Technical questions only (4gs). Keys give the file and source. Tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others.

### D1 What are the ALEXA 35's sensor size and EI range?
Super 35, 27.99 x 19.22 mm, 4608 x 3164 photosites; EI 160 to 6400.
`film-producer/frameworks/camera-and-lens-language.md` [S12710]

### D2 (expert) What does a 2.39:1 recording mode on the ALEXA Mini LF
  tell you about the crop?
It records 4448 x 1856, so the crop is made in the sensor read-out,
not in the edit; pick the mode for the delivery frame first.
`film-producer/frameworks/camera-and-lens-language.md` [S12710]

### D3 (selection) A hospitality film for social only, 9:16, and a
  cinema brand film at 2.39:1. Which lens family each?
Social: a character spherical set; anamorphic's squeeze and flare are
lost in a vertical crop. Cinema: anamorphic fits the wide frame.
`film-producer/frameworks/camera-and-lens-language.md`

### D4 How high is the sun over Dubai at noon on 21 June and 21 December?
About 88 and 41 degrees.
`film-producer/frameworks/light-design.md` [S12720]

### D5 (expert) How long is a 1.8 m person's shadow at 88 and 31
  degrees?
1.8 / tan(88) is about 6 cm; 1.8 / tan(31) is about 3.0 m.
`film-producer/frameworks/light-design.md`

### D6 How long does the low warm light last, and what follows for the
  plan?
About 26 to 30 minutes (sun 6 degrees to the horizon): one set-up and
two takes, not a scene.
`film-producer/frameworks/light-design.md`

### D7 (selection) An outdoor face scene fixed for 24 June midday, or
  for 15 January midday. Which needs diffusion, and why not the other?
June: the sun is near overhead, giving top light on the eyes. January
at 44 degrees is a workable side light.
`film-producer/frameworks/light-design.md`

### D8 What exposure time is a 180 degree shutter at 25 fps, and why does
  it suit a 50 Hz grid?
1/50 s, a whole multiple of 1/100 s, so mains-lit flicker does not band.
`film-producer/frameworks/format-and-look.md`

### D9 (expert) At 30 fps, which shutter angles are flicker-safe under 50
  Hz light?
108 degrees (1/100 s) and 216 degrees (1/50 s); 180 degrees is 1/60 s
and bands.
`film-producer/frameworks/format-and-look.md`

### D10 (expert) Does a 9:16 crop from a 3840 x 2160 master need an
  upscale? From 1920 x 1080?
No: 1215 x 2160 holds 1080 x 1920 (downscale 0.89). From 1080p the crop
is 608 x 1080 and needs 1.78x.
`film-producer/frameworks/format-and-look.md`

### D11 (selection) A UAE television spot and a vertical-only social
  job. Which format line each?
TV: 16:9 at the rate the station's own sheet asks (25 in the UAE).
Social: shot vertical at 30 fps, 4K capture only if reframed, export
1080p.
`film-producer/frameworks/format-and-look.md`

### D12 A plan has 12 generated steps and a 10 per cent second-attempt
  chance each. How many second attempts do you reserve?
Two (P80 of the binomial); the mean is 1.2.
`film-producer/frameworks/takes-and-attempt-budget.md`

### D13 (expert) Why treat a scene with a shared risk as one step in
  that sum?
Steps in one scene fail together (same face, same light), so
independence is generous.
`film-producer/frameworks/takes-and-attempt-budget.md`

### D14 What ask length is safe for non-skippable YouTube under both
  vendor readings, and why check the placement for 20?
15 seconds; Google Ads Help gives 15 to 60, YouTube Help 15 or 20 by
region, 30 on TV only; the UAE figure is not shown.
`film-producer/frameworks/durations-and-versions.md` [S12711] [S12712]

### D15 (selection) A 6 s bumper and a 60 s trust story for one client.
  One master or two pieces?
Two pieces: different jobs. Nested cut-downs fit one idea in many
placements.
`film-producer/frameworks/durations-and-versions.md`
