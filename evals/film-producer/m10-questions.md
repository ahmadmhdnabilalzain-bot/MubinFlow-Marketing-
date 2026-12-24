# Questions: film producer, unit M10 (hybrid, DCP, clearance)

Technical questions only (4gs). Keys give the file and source. Tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others.

### P1 Which DCP frame rate is guaranteed on every DCI projector?
24 fps video and 48 kHz audio.
`film-producer/library/m10/dcp-delivery.md` [S10902]

### P2 (expert) A 25 fps film goes into a 24 fps DCP. What changes?
Frames play slower and audio is resampled to match; a 90 s film becomes
93.75 s and pitch falls about 71 cents. A fixed 90 s slot fails.
`film-producer/library/m10/dcp-delivery.md` [S10902]

### P3 What is DCI Flat for 2K?
1.85:1 at 1998x1080; other ratios are padded with black.
`film-producer/library/m10/dcp-delivery.md` [S10906]

### P4 What bandwidth range does DCP-o-matic allow and what do most
  commercial DCPs use?
50 to 250 Mbit/s; most use 75 to 125.
`film-producer/library/m10/dcp-delivery.md` [S10901]

### P5 (expert) What is the per-frame size at the 250 Mbit/s cap at 24 fps?
About 1.30 MB (250 000 000 / 8 / 24).
`film-producer/library/m10/dcp-delivery.md` [S10903]

### P6 Which drive format is guaranteed in all cinemas?
ext2; the Disk Writer tool formats it.
`film-producer/library/m10/dcp-delivery.md` [S10904]

### P7 (selection) A cinema ad network takes a ProRes master. DCP-o-matic
  or the seller's own transcode?
Ask the seller first: their transcode saves the DCP step.
`film-producer/library/m10/dcp-delivery.md`

### P8 What does an encrypted DCP need to play?
A KDM for each screen.
`film-producer/library/m10/dcp-delivery.md` [S10905]

### P9 What does the DCP verifier report?
Errors, Bv2.1 errors and warnings; fix every error.
`film-producer/library/m10/dcp-delivery.md` [S10903]

### P10 What is the producer's first question about each shot in a hybrid
  film?
Does a real person, product, label or place have to be exactly itself?
If yes, shoot it.
`film-producer/library/m10/hybrid-plan.md`

### P11 (expert) Why shoot before generating in a hybrid film?
Generated shots need the shoot's light, lens and colour as reference.
`film-producer/library/m10/hybrid-plan.md`

### P12 (selection) A title sequence with no live shot to match: shoot
  first or generate first?
Generate first; nothing has to match a live shot.
`film-producer/library/m10/hybrid-plan.md`

### P13 What should be captured on set for generated shots?
References of each setup, a clean plate, a grey card and chart, lens and
height notes, light direction.
`film-producer/library/m10/hybrid-plan.md`

### P14 What are the three audition pieces for a voice?
One with numbers and a price, one with brand name and a foreign word,
one emotional line.
`film-producer/library/m10/voice-casting.md`

### P15 (selection) A hero film with a character that must act: library,
  actor or synthetic voice?
The client's own actor records under written consent; a synthetic voice
does not fit a film that depends on acting; with none, change the idea.
`film-producer/library/m10/voice-casting.md`

### P16 (expert) May a recording be used to train or clone a voice?
Only with written consent naming that use; never as a shortcut for a
missing buy-out.
`film-producer/library/m10/voice-casting.md`

### P17 What are the two clearance passes?
Script pass (list from the script) and lock pass (watch the locked
picture for what appeared unplanned).
`film-producer/library/m10/clearance-log.md`

### P18 (expert) What does `clearance-log-check.mjs` flag?
No document, UAE not named in scope, term ending before the campaign,
open status, no timecode.
`film-producer/library/m10/clearance-log.md`

### P19 When is a chain of title broken?
When one row's grantee is not the next row's grantor, or the last grantee
is not the film's owner.
`film-producer/library/m10/chain-of-title.md`

### P20 What do you save for a generated asset?
The tool, plan, date, and the terms page as a file the day it was made.
`film-producer/library/m10/chain-of-title.md`

### P21 (selection) A feature sale needs chain of title: your own table,
  or a lawyer's report?
A lawyer's report (needs the owner); the table is the base.
`film-producer/library/m10/chain-of-title.md`

### P22 (selection) A health clinic film: generated patients, or staff
  and facility shot?
Shoot staff and facility; no generated patients or before-and-after
pictures.
`film-producer/library/m10/sector-plans.md`

### P23 What sets the route in every sector?
The claim.
`film-producer/library/m10/sector-plans.md`

### P24 (expert) A property film shows a view of an unbuilt tower. How is it
  handled?
Generated or rendered, labelled as an impression; the sold unit and view
are shot.
`film-producer/library/m10/sector-plans.md`

### P25 What is the camera plan rule for an event?
One camera is a wide safety that never leaves its frame.
`film-producer/library/m10/event-and-documentary-plan.md`

### P26 (selection) A panel of four, two cameras or multi-camera with ISO?
Multi-camera with ISO and a sync plan if a day is allowed for the edit;
two cameras otherwise.
`film-producer/library/m10/event-and-documentary-plan.md`

### P27 Name the animation gate after which change is a new order.
The locked animatic.
`film-producer/library/m10/animation-planning.md`

### P28 (expert) How do you scope an animation without a price?
By finished seconds, characters, places, lip-sync lines and language
versions; get quotes per second from two vendors.
`film-producer/library/m10/animation-planning.md`

### P29 Why were UAE rates and drone times not given?
No primary page was readable on 14 Dec 2026; the method stands.
`film-producer/library/m10/uae-rates-and-drones-today.md`

### P30 (selection) Quote of a foreign day rate to fill a gap: use it?
No. Mark "no UAE quote yet" and ask in writing.
`film-producer/library/m10/uae-rates-and-drones-today.md`

### P31 (expert) A talent release covers the shoot day only. The client
  wants a six-month cut-down in a new market. What is the finding?
A gap in the chain of title: the scope must match the plan, versions
included. Get the wider grant before release, or replace the element and
log the replacement.
`film-producer/library/m10/chain-of-title.md`

### P32 (expert) A generated shot is in the film. What do you save for
  it in the chain of title, and why on the day it is made?
The tool, the plan, the date and the tool's terms in force, saved as a
file with its address and date: the terms can change later.
`film-producer/library/m10/chain-of-title.md`

### P33 (expert) How do you read a chain-of-title table to find a gap?
Down the rows: each row's grantee must be the grantor of the next, or
the film's owner. A row that does not link is a gap to close.
`film-producer/library/m10/chain-of-title.md`

### P34 (expert) Why is the animatic locked, and what is a change after
  it?
Each later stage is built on the one before and costs more to change; a
change after the locked animatic is a new order.
`film-producer/library/m10/animation-planning.md`

### P35 (expert) The asset build started before the animatic was locked.
  What fails, and what should have been done?
A shot can need a new angle on a finished model. Lock the animatic
first, then build characters, props and places.
`film-producer/library/m10/animation-planning.md`
