ROLE: WORKER

# W-STUDY-CLOSE: bring the last open sites to a full pass

Read `docs/briefs/attachments/lean-rules.md`, then
`docs/briefs/w-sector-bar.md` (parts "Goal", "Lane `second-look`",
"Rules and checks") and `docs/briefs/attachments/site-study-list.md`,
then the lines on your sites in
`docs/handover/2026-12-23-study.md`. Do the work yourself, start no
sub-sessions, skip any plugin set-up prompt. Never read `HANDOVER.md`
or `LEDGER.md`.

## Goal

The owner's order: his 53 reference websites are studied so fully that
nobody has to do it again. Each site below has a study file; most owe
one return visit. You wrote none of them. Bring your sites, one after
the other, to a state where nothing is open.

## Lanes

Branch `claude/w-study-close-<lane>`, based on
`claude/adoring-rubin-ijyjx6`. Take each file from the branch named
(`claude/w-sector-bar-<name>`):

    git fetch --depth=1 origin claude/w-sector-bar-<name>
    git checkout FETCH_HEAD -- skills/taste/library/websites/<site>.md

| Lane | Sites (branch that holds the file) |
|---|---|
| r1 | forge-automotive (check-6), rivian (second-look-2) |
| r2 | hubtown (second-look-2), bbf, casa-momo (check-4) |
| r3 | siena-film (check-10), messenger-abeto (check-3) |
| r4 | star-atlas, tracing-art (check-10) |
| r5 | lightship (check-15), pebble (check-6) |
| r6 | polestar (check-6), explore-primland (check-4) |
| r7 | both cartier (check-5; compare second-look-2) |
| r8 | montfort, zentry (study-j joined with check-13) |
| r9 | igloo-inc (second-look), kpr (check-16) |
| r10 | everswap (check-16), oryzo (check-8 with study-b2) |
| r11 | kriss-ai (check-8 with study-b2), terminal-industries (study-b2) |
| r12 | autopilot (study-b3 with study-b2), navigate (study-b2) |
| r13 | vibrant-wellness, m2-clinic (second-look) |
| r14 | anima-wellness, seed, google-cloud-healthcare (check-14) |
| r15 | on-energy, zettajoule (study-h) |
| r16 | anduril, general-fusion, hanwha-ocean (study-h2 with study-h) |
| r17 | santioni-spirits, chartogne-taillet (check-17) |
| r18 | good-meat, kombu (check-9) |
| r19 | pendereckis-garden, bennos-light (check-18) |
| r20 | artis-milky-way, esa-eclipse-trio, monet-100 (check-7) |
| r21 | rspca-animal-futures, floema (check-12) |
| r22 | sea-shepherd-no-fishing-net (study-f) |
| r23 | springs, gucci-dive, both dior, moncler (check-11), films only |

Where two branches are named, read both and join them by hand: a line
stays only when a picture proves it.

## Steps for each site

1. Read the study. List everything open: in "Where this stands", in the
   tables and in the text, in whatever words ("not tried", "thin",
   "from stills", "one direction only").
2. Fetch its recordings (`kept <site>`, `kept fetch <site>/<name> --out
   <dir>`), cut them (`tools/visit-shots.mjs`), open every sheet of the
   main walk and the phone walk, AT MOST EIGHT pictures at once, notes
   before the next eight. Correct the study from your notes. An earlier
   checker's count is no evidence: `node tools/sheets-seen.mjs <folder>`
   reads your own session. Every OTHER recording kept for the site is
   opened whole too, at one picture a second or finer, and the study's
   second look gives each one its own line, "N of N sheets".
3. One return visit for the open list of ALL your sites on one machine:
   plan every move first, so the machine runs minutes and not hours.
   Close a line by trying the thing. Keep each recording in the store
   before the next one. Stop the machine as soon as you only look.
4. Look at the return recordings, finish the text. What nobody may see
   stands after "Unseen:" with the reason.
5. `node tools/sheets-seen.mjs` and `node tools/site-study-pass.mjs
   <study.md>` both clean; commit "ready for the lead"; push. Do NOT
   set `studied`: the lead does, after reading.

## Machines and money

Commands and rules are under "Visits" in the study handover. Always
`--lane <your lane>`. Only eight machines run at once over all lanes and
about 20 dollars are left for everyone: aim at 20 to 30 minutes for a
lane. When none is free, go on with sheets and ask again later. A
`start` that was cut off may still have rented: ask `status`. Never
`stop --discard`. End the store with `kept stop` when you do not use it.
Never touch any other machine, volume or endpoint.

Never visit springs.estate, Gucci, Dior or Moncler, never open Behance,
work around no refusal, send and buy nothing. No Google model watches.

## Rules and checks

Lines at most 80 characters, British spelling, a study at most 500
lines. The repository is public. Copy no code, picture or text of a
site; no capture goes into the repository. Edit only your sites' study
files and the spend log the tool writes. Run `node tools/
check-lines.mjs`.

## Report

Push at least every 30 minutes. When a site is ready, and at the end,
send the lead one message with `send_message` (session in the message
that started you): site, sheets seen of made, what was tried on the
visit, what stays unseen and why, minutes and dollars. Do not stop to
ask: decide and say so. If you are full before the last site, push, say
which site is left, and stop.
