ROLE: WORKER

# E1R3 fix: sound-designer

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-sound-designer.

## Fixes

F1. Peak and level consequences of every gain or mix note.
Method, to add as a section "Peak ledger for a gain, a stem sum or a
client note" in `playbooks/make-the-sound-pass.md` (after the level
script checklist), as numbered steps each with a "Done when":
1. Tabulate each deliverable: integrated loudness, short-term maximum,
   true peak, measured on the export. If only a compressed file came,
   ask for the lossless master (a lossy file adds encoder delay and
   overshoot); say what was measured and on what.
2. For every gain proposed: peak after = peak + gain. Excess over the
   ceiling is the reduction a limiter must supply. When the excess is
   more than about 3 dB [judgment], it is a re-mix at stem level, not a
   repair: name the stem to lower. Never call it a click to fix.
3. Worst case: stem peaks can coincide, so also sum them
   (20 log10 of the sum of 10^(p/20)); the voice stem alone
   understates the peak.
4. Read which measure the spec names (integrated, short-term maximum,
   momentary). A piece that meets only the integrated figure fails a
   short-term limit; say so and refuse the integrated-only argument.
   Remark any louder stretch with no voice.
5. After limiting, measure again, loudness and true peak, and write a
   line "re-measured after the limit".
6. Mono fold: measure it, or compute from the correlation (script),
   never estimate by eye.
7. Recompute a client's quoted figure from the same measure before
   agreeing or refuting it.
Script: `scripts/peak-ledger.mjs` (gain, sum and fold commands:
peak after gain and limiter excess; worst-case sum; fold change from
correlation, 10 log10((1 + rho) / 2) for equal channels). The
playbook tells the agent to run it and paste the output.
Worked example (invented UAE case): a showroom in Sharjah with three
online spots on separate stems, one asked +gain "to match", a spec
naming a short-term maximum, and an MP3 supplied. Show the table, the
excess, the worst-case sum, the verdict per spot and the note sent.
Router: add to the "Make the sound-pass" line: "client loudness note",
"gain", "peak", "mono". Phrases: "Peak ledger", "re-measured after
the limit", "worst-case stem sum".

F2. Sync frame when picture is blurred (`playbooks/effects-to-picture.md`
step 4, plus the Router line "sync", "hit on a reveal", "motion blur").
Method: 1. Step through the event frame by frame; the sync point is the
first frame of visible contact (the first frame the change can be seen),
never the last blurred frame. 2. Place the peak there; the onset may lead
by 1 to 2 frames so the peak lands on it. 3. Know the asymmetry: sound
early is noticed at a shorter offset than sound late (the published
broadcast thresholds are about 45 ms lead and 125 ms lag
[unverified until read; add a source row to `sources.md`]); convert both
to frames at the film's rate with the script, and write the window on the
cue row. 4. Aim for the contact frame; do not use the lag allowance as a
target. Script: `scripts/sync-window.mjs <fps>` (ms to frames, both
sides, one decimal). Worked example: a door closing or a pour with motion
blur in a 25 fps film, the frame chosen, the window, the cue row.
Phrase: "first frame of visible contact".

F3. Frame rate and refresh cadence on a venue screen
(`playbooks/broadcaster-spec-intake.md`, new questions 13 and 14, and a
section in `frameworks/spatial-and-delivery-formats.md`; Router line for
the intake gains "LED wall", "venue screen", "frame rate", "conform").
Method: 1. Ask the venue (through the account manager) the wall's
refresh rate, the frame rates its controller accepts and whether it
resamples. 2. Refreshes per frame = refresh rate / frame rate; when not a
whole number the repeat pattern is uneven (for example 2, 2, 3, 2, 3) and
pans and tracking shots judder; list the shots at risk. 3. Offer, in
order: the venue sets the controller to a multiple of the delivery rate;
or deliver at a rate that divides the refresh rate; or accept the
judder and say where. 4. A venue master is its own row: one master per
destination, never a conversion of another master; stems are
rate-independent but the beat grid and cue frames are re-derived. 5. If
the picture speed changes, the audio changes with it: state the ratio,
the pitch in cents and the new tempo. Script:
`scripts/refresh-cadence.mjs <refresh> <fps>` (ratio, whole or not, the
repeat pattern over one second). Worked example: a Dubai mall wall at a
stated refresh rate and an online cut of the same film at a different
rate. Phrase: "refresh cadence".

F4. Music cue sheet and licence tier for broadcast
(`playbooks/music-clearance-request.md` new steps; the tier detail in
`frameworks/music-and-licensing.md`; Router line for clearance gains
"cue sheet", "TV spot", "licence tier"). Method: 1. For any spot that
airs, write a music cue sheet: one row per cue with title, writer,
publisher, performer, library or label, use (background or featured),
in and out time, duration. 2. Ask the rights holder which tier the
licence is: online only, broadcast, or all media; territory the UAE;
term; sync and master both covered. "All media includes TV" is a claim to
get in writing, not to assume. 3. Ask the station whether it wants the
cue sheet and in what form. 4. Hold the TV master until the tier is
written; the fallback is a voice-and-effects master that needs no music
right, made at the same time. 5. Log the date of each reply. Worked
example: a 30 s TV spot using a library track licensed online only.
Phrase: "music cue sheet".

F5. Classify every client point after delivery
(`playbooks/client-feedback-repair.md`, new section "Classify every
point", and `owner-terms.md` cross-reference). Method, one row per point:
a. a defect against the signed brief or the platform spec the brief
   named: the agency fixes it, no revision used, and states the measured
   delivered value, the target and the gap (in LU or dB);
b. clear, workable feedback inside the brief: the one free revision,
   which is on the agency, with no revision line on the quote (4gg);
c. a new direction, a second pass or a second version: a change order at
   cost sheet x 5, paid first (4ea, 4ch);
d. a real-world licence: charged as stated, at the licence's own price,
   not x 5;
e. a refund or stop: no refund (4ea); name it as a risk to the account
   manager and the managing director (4gi);
f. a re-export of the approved master to a new crop, size or format:
   a delivery task, sorted by what changed, never by how it was logged.
Decline only what a rule forbids, give the reason in one sentence and the
nearest workable alternative in the same reply (4gi). Worked example:
one message from an invented Abu Dhabi client with five mixed points.
Phrase: "Classify every point".

## Lines to correct

- SKILL.md:63-65 says anything public, paid or sent waits for "the
  client or the owner"; must say the client's authorised user or the
  managing director (4gi).
- playbooks/client-feedback-repair.md:38 and :56 count "the client's own
  sign-off" as a step with no end; must give the client 48 hours for a
  preview and say silence is approval (4ft); :75 asks a final yes in
  writing; must say a reply or the silence after the stated window
  closes it, logged with the version name (4ft).
- playbooks/effects-to-picture.md:24, frameworks/beat-grid-and-sync.md
  :11-13, frameworks/pace-and-breath.md:43 and
  frameworks/trailer-and-theatrical-sound.md:87 say a frame late is safe
  and a frame early is a fault; must give the contact frame rule and the
  lead and lag window of F2 (no ledger id; accuracy).
- owner-terms.md:15 (term 2): add that the free revision is on the
  agency, no revision line on the quote, and the agency works to avoid
  revisions (4gg); keep the rest.

## Done when

- F1 to F5 phrases are in the playbooks named, each with a worked
  example and a "Done when"; Router lines exist; three scripts run and
  are tested on two fresh cases each (edge: gain that needs no limiter;
  refresh that divides evenly; fold at correlation 1 and -1).
- The four corrections above are made and the stale phrases are gone
  from every `.md` under `skills/sound-designer/`.
- Checks in COMMON.md pass; landed test written first and seen to fail.
