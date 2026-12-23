ROLE: WORKER

# W-SITE-VISITOR: see a website move, as a person sees it

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions, skip any plugin set-up prompt.
Never read `HANDOVER.md` or `LEDGER.md`.

## Goal (rule 5ag)

The owner's reference websites are real-time 3D. In this container the
browser draws them at about six frames a second, so nobody can judge
the movement. Build a visitor: a real browser on a rented graphics
machine that you drive live, step by step, from what you see, with the
screen recorded at full speed.

## Build `tools/site-visit.mjs`

- `start`: rents one machine through the RunPod API (the proxy adds the
  key; `api.runpod.io` GraphQL answers, `rest.runpod.io` may not), a
  strong card (the owner's word, 23 December): RTX 4090, else RTX 5090,
  RTX 6000 Ada, L40S, RTX A6000, in the secure cloud, a public image, driver
  capabilities for graphics on. On it: a headed Chrome on a virtual
  screen drawn by the card, a screen recorder at 60 frames a second with
  sound, and a small server behind the machine's https address that
  takes commands only with a long random token made for this run.
- Commands: open, look (a screenshot now), move, hover, click, press,
  drag, wheel with natural speed and ease, type, back, phone or desktop
  size, record on and off, fetch a recording, frame rate now, name of
  the graphics card. Proof that the card draws: refuse to record when
  the renderer is software or the page stays under 40 frames a second
  on a page known to be light.
- `stop`: ends the machine. It also ends by itself after 20 minutes
  without a command and after 4 hours at most, and `start` first ends a
  forgotten one of ours by its name. Never touch another machine or the
  endpoint `gpu-studio`.
- `watch <recording>`: cuts it to parts Gemini accepts, has Gemini Flash
  give a timed account of what moves and how
  (`tools/lib/gemini-door.mjs`, usage recorded), and saves frames every
  half second and at each cut.
- No key, token or address of the machine in a file or a log that is
  pushed. Nothing is typed into a form of a visited site, nothing sent
  or bought. A site that refuses automated visits is left alone.

## Prove it

Visit https://landonorris.com/ and https://www.igloo.inc/ from the
entry to at least three chapters or pages each, menu included, desktop
and phone. Write the two studies in full, as step 4 of
`docs/briefs/w-sector-bar.md` asks: they are the model for the lanes
that follow. Push the tool as soon as the first visit works, and say so
in your output: four study lanes wait for it.

## Rules and checks

Tests with a stand-in machine for each command, the time-outs, the token
and the software-renderer refusal. Recordings and frames stay out of the
repository. Lines at most 80 characters, files about 300, functions
about 30, British spelling. The repository is public. Never skip or
loosen a test, never delete a folder, do not edit `LEDGER.md`,
`HANDOVER.md` or the ledger files in `org/`. Run `npm run gen:check` and
`node tools/check-lines.mjs`.

## Report

Branch `claude/w-site-visitor`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request. Do
not stop to ask: decide and say so. Your last message is the report: the
card, the frame rate reached on each site, the cost, how a lane starts
its own machine, and what you could not see.
