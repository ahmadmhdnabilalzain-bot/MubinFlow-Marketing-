# Questions: creative-director, unit J1 (crafts and strategy hand-over)

Technical questions only (4gs). Keys give the file and source. Level
tags: (expert) is interviewer depth; (selection) asks which approach
and why not the others. Shoot and interview answers are advice: we shoot
nothing (4so), and interviews are the client's to hold.

### J1 What loudness target and true-peak limit does EBU R 128 set?
Programme loudness -23.0 LUFS, 1.0 LU only where not practical (live),
0.2 LU QC meter error, and true peak no higher than -1 dBTP.
`library/j1/sonic-direction.md` [S7700].

### J2 One large music service normalises to what, and what headroom?
-14 LUFS; it leaves 1 dB headroom for lossy encodings. A louder
master is turned down. `library/j1/sonic-direction.md` [S7701].

### J3 A mix measures -26 LUFS with a -6 dB peak. Gain to -23, peak ok?
+3 dB; the new peak is -3 dB, under the -1 dBTP ceiling.
`scripts/craft-checks.mjs loudness -26 -6`
[S7700].

### J4 (expert) Same mix, but the peak is -2 dB. What now?
+3 dB puts the peak at +1: it needs a true-peak limiter (or less
gain), then re-measure. `library/j1/sonic-direction.md` [S7700][S7702].

### J5 Which standard defines how loudness and true peak are measured?
ITU-R BS.1770 (5th revision, 2023, in force). A meter that follows it
is the reference. `library/j1/sonic-direction.md` [S7702].

### J6 How many flashes per second is the accessibility limit?
No more than three in any one-second period (or below the flash-area
threshold). `library/j1/motion-direction.md` [S7703].

### J7 (expert) A cut has 6 flashes in 2 seconds. Pass?
Only if no single second holds more than 3: six spread evenly pass, four
inside one second fail. Check the area threshold too.
`scripts/craft-checks.mjs flash` [S7703].

### J8 What duration range suits most interface animation?
100 to 500 ms; about 100 ms for feedback such as a toggle, 200 to
300 ms for a modal. `library/j1/motion-direction.md` [S7708].

### J9 When can motion started by a user be switched off?
Always, unless the animation is essential to the function or the
information. `library/j1/motion-direction.md` [S7704].

### J10 (expert) An autoplay hero loop runs 12 seconds. What is needed?
A way to pause, stop or hide it: moving content that starts
automatically and lasts over 5 seconds needs one.
`library/j1/motion-direction.md` [S7705].

### J11 Which captions and description duties apply to a film?
Captions for prerecorded audio; audio description for important
visual information. `library/j1/sonic-direction.md` [S7707][S7706].

### J12 What does the FEFCO code name?
Corrugated box styles, by number, in a shared international system.
Ask the maker for the dieline as a vector file.
`library/j1/packaging-direction.md` [S7714].

### J13 Which colour system do VFX studios use to interchange images?
ACES, with linear scene-referred renders handed over as OpenEXR.
`library/j1/cgi-vfx-direction.md` [S7715][S7717].

### J14 (expert) Why name a VFX Reference Platform year in a hand-in?
Studios pin tool versions to a calendar-year platform of exact
versions, so files open the same everywhere.
`library/j1/cgi-vfx-direction.md` [S7716].

### J15 Stage one to five of a CG job: where is the look fixed?
Stage 2, look development: one signed hero frame. A change after
animation re-renders everything. `library/j1/cgi-vfx-direction.md`.

### J16 (expert) A 10 s, 30 fps turntable takes 6 min a frame. Hours?
300 frames x 6 min = 1,800 min = 30 machine-hours; on 5 machines,
6 hours. `library/j1/cgi-vfx-direction.md` [judgment].

### J17 (expert) What are the five components of positioning?
Competitive alternatives, unique attributes, value, target customer,
market category (category last). `library/j1/positioning-and-platform.md`
[S7712][S7713].

### J18 What is the swap test?
Put a rival's name into the position; if it still reads true it is a
category claim, not a position.
`library/j1/positioning-and-platform.md`.

### J19 (expert) What is the reverse test, and what does a pass look like?
If the opposite is also a credible position, it is not an insight or
position. Passing means the opposite is not credible.
`library/j1/insight-mining.md`.

### J20 (expert) Why trust behaviour over what people say?
What users say and do differ; the gap is the lead.
`library/j1/insight-mining.md` [S7709].

### J21 (expert) What does jobs to be done add to an interview plan?
It frames progress sought in a circumstance and the forces for and
against a choice: functional, social, emotional.
`library/j1/insight-mining.md` [S7711].

### J22 When do you run a diary study?
When habits across days or weeks are the question: self-reports in
context over days to a month. `library/j1/insight-mining.md` [S7710].

### J23 The four-part insight form?
"[Who], when [situation], want [desire] but [obstacle], so they
[workaround]." `library/j1/insight-mining.md`.

### J24 (expert) How many interviews per segment is a start?
Five to eight to surface main patterns, then check the themes; three
quotes per theme before it counts. `library/j1/insight-mining.md`
[judgment].

### J25 ROMI: 1,500 boxes, 700 baseline, 40 other cause, 55 each, 38,000?
Incremental 760; value 41,800; ROMI 1.1.
`scripts/craft-checks.mjs romi 1500 700 38000 --adjust 40 --margin 55`.

### J26 (expert) Why list other causes in an effectiveness case?
A sceptic names price, offer, media weight, season and rivals first;
the case must rule each out or remove its effect.
`library/j1/effectiveness-case.md`.

### J27 What must exist before the work for a case to stand?
The business objective and its measure, set in the brief, with a
baseline over a comparable season. `library/j1/effectiveness-case.md`.

### J28 Capital height for a sign read at 30 m, glance and sustained?
Distance/100 is 300 mm for a glance; distance/250 is 120 mm for a
sustained read; test on a mock-up. `scripts/craft-checks.mjs legible`.

### J29 (expert) 22 shots in 10 set-ups: days and load?
One day at 10 set-ups a day; 2.2 shots per set-up, not overloaded;
check against the day sheet. `scripts/craft-checks.mjs shotday`.

### J30 What must be on the first frame of each lighting set?
A grey card or colour chart, so the retoucher can match colour.
`library/j1/photo-direction.md` [judgment].

### J31 (selection) Catalogue of 200 identical-light product frames. Where?
Studio, controlled light: repeatable and cheap per frame. Location
sun moves across the day; stock is not the brand's product.
`library/j1/photo-direction.md`.

### J32 (selection) A launch needs a hero product on a real skyline in 3 weeks.
Hybrid: studio product shot with a location plate and a composite.
Full CG is slower to approve, generation drifts on product detail.
`library/j1/photo-direction.md`, `cgi-vfx-direction.md`.

### J33 (selection) Interface icons and loops, crisp at any size, small files.
Vector playback (Lottie or Rive). Video is heavy and soft; frame by
frame is slow. `library/j1/motion-direction.md`.

### J34 (selection) A challenger with one strong attribute for a clear group.
Niche or best-for frame. A leader frame fails the evidence test; a new
category costs a long teaching job. `library/j1/positioning-and-platform.md`.

### J35 (selection) A brand with no history of marketing data wants proof.
Before-after with controls and the client's own baseline; a mix
model needs history. `library/j1/effectiveness-case.md`.

### J36 (selection) A seasonal limited run of a premium food range.
Sleeve over a stock pack: cheap, quick. Custom structure costs tooling
and lead time; digital short run for variants.
`library/j1/packaging-direction.md`.

### J37 (selection) New category, unknown habits, six weeks.
Interviews plus a short diary; a survey only bounds what you already
imagine. `library/j1/insight-mining.md`.

### J38 (selection) Hero film that must become the brand's sound.
A score the client commissions (advice); library tracks are not
distinctive. For ten fast
social cuts, library is right. `library/j1/sonic-direction.md`.
