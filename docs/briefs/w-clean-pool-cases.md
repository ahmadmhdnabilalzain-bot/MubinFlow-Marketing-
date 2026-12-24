ROLE: WORKER

# W-CLEAN-POOL-CASES: one short report with pictures for each website case

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Do the work yourself; read neither `HANDOVER.md` nor `LEDGER.md`.

## Why

The owner (24 December, rule 5cn): "we will create another knowledge pool
that's clean, totally clean ... literally just picking the top most
important stuff ... start with the 52 cases that I gave you ... organized
in a way that the agent will access it, understand what is it, check the
visuals, understand the standard that is there, the speed of motion, the
effects, what happened". The old studies are true but long (about 270
lines), and no agent ever sees their pictures. An agent must be able to
open one case and, in two minutes, SEE the standard and know its speeds.

## What one case is

`clean-pool/websites/cases/<site>.md`, 60 to 110 lines, in this order:

1. **What it is.** Name, link, sector, for whom, what the visitor should
   do at the end. How we know it: seen live, or from films or stills only
   (say so in the first lines).
2. **Why it is the standard.** The one idea, then at most three reasons,
   each something a visitor sees.
3. **The pictures.** A table: picture number, second of the visit, what
   to look at. The numbers are printed on the sheets.
4. **What happens, second by second.** Arrival, each chapter, each change
   between chapters, the end.
5. **Speed of motion.** A table: what moves, what starts it, how long it
   lasts, how it starts and stops, measured or estimated. Every figure
   comes from the study or from the recording; none is guessed. What was
   not measured says so.
6. **Effects, and how each is made.** The effect in plain words, how it
   is done, and what we would make it with (real 3D models and three.js,
   prepared film, made pictures; never objects drawn by code).
7. **Light, material, colour, type, layout.** With figures.
8. **Pointer, sound, phone, load.**
9. **Take this.** Three to five things worth carrying to another
   business, each with the reason it works on people. Then **Go further**:
   one thing we would do better. Then **Not ours**: what this site does
   that our owner refuses, one line each, with the blacklist number when
   `clean-pool/websites/blacklist.md` is there.

Nothing else: no page lists, no file sizes of single textures, no method
notes, no history of how it was studied.

## The pictures

- From the recordings in the store, not from the web. Commands:
  `docs/handover/2026-12-23-study.md`, "Visits: rules and commands"
  (`node tools/site-visit.mjs kept <site>`, `kept fetch`, `kept stop`;
  `node tools/visit-shots.mjs`). NO SITE IS VISITED AGAIN.
- **Sheet 1, the visit**: 9 to 12 large stills in order: arrival, every
  chapter at its best moment, the end.
- **Sheet 2, the motion**: the two or three strongest changes, each as a
  strip of 6 to 8 stills with the seconds printed, so the movement can be
  read from left to right.
- **Sheet 3, the phone**, when the store has it: 4 to 6 stills.
- Each sheet at most 2000 px wide, webp, sharp enough to read type and
  see material; numbers printed small in a corner, never over the subject.
- The sites belong to others and this repository is public: NO PICTURE
  GOES INTO GIT. Sheets live in `clean-pool/websites/pictures/<site>/`
  (add the folder to `.gitignore`), are kept in the store under the site
  name `clean-pool`, and are listed with their sha256 in
  `clean-pool/websites/pictures.json`.
- Look at every sheet yourself before you write a word: the report says
  what the picture shows. Where picture and study differ, the picture wins
  and you say so in your report to the lead.

## Rules

- Written fresh. The study is your source of facts; copy no sentence from
  another file of the old pool.
- Plain British English, short sentences. A reader who has never heard of
  the site understands it. No praise words without what is seen.
- End the machine in the store the moment you have fetched your files.
  Never touch the volumes `mubinflow-gpu-studio` and `jewelry-agent` nor
  the endpoint `gpu-studio`. Nothing in the store is deleted.
- No generation of any picture, film, 3D or sound. No paid model call.
- Lines at most 80 characters, no client named, no weakness of ours.

## Lane `model` (first, alone)

1. `igloo-inc`, whole, as the model for all others.
2. `tools/clean-pool-pictures.mjs`: `sheet` (makes a sheet from stills),
   `fetch [site]` (brings sheets from the store into the folder, checks
   sha256, one machine for all, ended at once), `check` (every case has
   its report with the nine parts, its sheets listed, 60 to 110 lines).
   Reuse the functions of `tools/site-visit.mjs`, no new dependency.
   Tests: a case without pictures, without a speed table, or too long is
   refused.
3. Send the lead the three sheets (paths) and the report's branch and
   hash. STOP and wait: the lead opens them beside the study.

Lanes `a` to `f` start when the model is accepted; the lead sends the
list of sites.

## Checks and report

Checks per case: your sheets looked at, the tool's check, line length.
Never the whole test suite.

`node tools/check-lines.mjs`, `node tools/clean-pool-pictures.mjs check`,
your tests. Branch `claude/w-clean-pool-<lane>`; push only there, often, no
pull request. Report by send_message to
session_013JoX2gufpA9B8Vif9hnGGA, in ten lines: the hash, what you saw in
the pictures that the study had wrong, what could not be shown, what the
machine cost, whether it is ended.
