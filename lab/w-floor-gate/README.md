# w-floor-gate: proofs and the live run (LEDGER 4mg)

17 Dec 2026. Branch claude/w-floor-gate.

## Planted faults (proofs/)

`plant.py` plants one fault at a time, records the failing test, removes
the fault and records the passing run. Eleven faults, each caught:
below the lowest not refused; below the median not refused; the judge's
order ignored; speed taken from the model; final approval with no
verdict; send before the floor; sign-off before the floor; the council
packet without the floor; a site dropped from the list; no hold after
two returns; a failed capture not replaced.

## Live run (live/)

Our five concept pictures (lab/landing-concepts/c1 to c5, sector
software) were each judged blind beside live captures of three software
floor sites, by the creative director's seat (gemini-4-carbon, through
tools/lib/usage.mjs, internal job INT-floor-gate, usage in jobs/).
**All five fall short and go back** (outcome "back", round 1):

| picture | ours overall | floor median | falls short on |
| --- | --- | --- | --- |
| c1 | 3.25 | 7 | type, layout, clarity |
| c2 | 1.25 | 7.75 | type, layout, imagery, clarity |
| c3 | 3 | 8.25 | type, layout, imagery, clarity |
| c4 | 2.25 | 8 | type, layout, imagery, clarity |
| c5 | 2.5 | 7.75 | type, layout, clarity |

Type and clarity score 0 to 1 because these concept pictures carry no
headline, words or product screen; the judge scores what it sees. Whether
a hero picture should be judged on type and clarity, or only a whole-page
picture, is the lead's call: the gate judges what it is given.
A page route run (a lab page, served locally) also fell short:
`live/verdict-page-craft-layout-v1.json`. Two floor sites could not be
captured (harvey.ai too heavy, raycast.com too slow); each was replaced
by the next site and the verdict says so. `live/flow-demo.txt` shows the
flow recording a verdict and refusing the send.

Cost: USD 0.4952, from `jobs/internal/INT-floor-gate/usage.jsonl`. The
job's cap file is USD 100, a ceiling that does not bind (LEDGER 4md: no
cap). No capture picture is kept: they live in a temporary folder that
the tool removes.

## Update 17 Dec (LEDGER 4mi, 4mk)

The judge now scores the owner's ten points (type, colour, layout,
navigation, imagery, motion, interaction, clarity, speed, phone). A
picture is judged on those it can show (type, colour, layout, imagery,
clarity, and navigation where a menu is drawn); a page on all ten, from
its film, phone capture and measures. The model is whatever org/runtime.json
gives the creative director; the tool refuses a call answered by another.
The verdict has an empty `guidelines` list for w-floor-guide. The live run
above was made with six points on gemini-4-carbon and is not repeated:
no paid call is made until the lead says the model switch has landed.
