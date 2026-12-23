ROLE: WORKER

# W-APP-VISUALS: our agents make the client app's look, by an order

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do
the work yourself, start no sub-sessions, skip any plugin set-up
prompt. Never read `HANDOVER.md` or `LEDGER.md`.

## Goal

The owner (rule 4wx): "But the app visuals I need them done from our
agents"; "Since we have a massive library and knowledge there, it would
be smart to use them". The client app's visuals (screens, pictures,
motion) are made by our own agents through the coded order flow, from
our block library and knowledge pool, never by hand or by a side brief.

His bar for every app screen: "would 'meta' for example accept this app
by their standard of design?"; "Smooth 3D UI motion graphics animation,
a translucent frosted glass dashboard floating in dark space, glowing
holographic data rings ... iridescent light reflections gliding across
metallic edges, 60fps, ultra-clean big tech product reveal style". All
pictures and visuals shown to him before are rejected: use none of
`lab/app-directions/` or `lab/w-app-visual*/` as a base.

What stands: `tools/lib/app-visuals.mjs` and its test refuse any new or
changed app visual with no record of the order that made it. Missing:
the order itself.

## Build

1. An order type for the app's own look, run by the same lifecycle,
   step loop and model door as the website order (read how
   `jobs/mubinflow-ae-site` runs; reuse its steps, add no second
   engine). Steps: read the app (its real screens and states, captured
   from a running `apps/web` with sample data that is full, not empty);
   three directions from the design seat; the owner picks one; the
   design system (tokens for light and dark, type, depth, movement);
   the screens; the checks; the judging; apply.
2. Every step's call opens the guides of its own work from the pool
   (rule 4zt: a seat's call that opened no guide is refused). Name an
   action for each step in `org/actions.json` and `org/action-steps.json`
   as the website's steps do, with a test that each opens its guide.
3. The makers may place anything in our own library: web blocks,
   shaders, 3D, motion.
4. Screens covered: home, sign-in, sign-up, chat, piece review, plan
   and checkout, work in progress, delivery, figures, settings, and
   their empty, loading and error states; English and Arabic, light and
   dark, 390 and 1440 wide.
5. Checks before any judge: the bans in `docs/standards/ui-bans.md`,
   contrast, 44 px targets, keyboard path, reduced motion, nothing cut
   off, 60 frames a second on the moving parts, first load weight
   measured. A fault goes back to its maker for that part only.
6. The apply step writes the chosen files into `apps/web`, records each
   file's hash on the order and in `org/app-visuals.json`, and can put
   the former look back. It refuses without the owner's recorded pick
   and his recorded yes to the finished screens.
7. A page on the order that shows the owner the three directions, and
   later the finished screens, to open on his phone.

## Rules that hold

- No paid call: run the whole order from start to apply with scripted
  answers, on a scratch copy, and file the run. The lead makes the real
  run. Say in your report which command starts it and which steps pay.
- Do not change the app's present look: the order does, later.
- No spend figure stops a run; every call is logged.
- Lines at most 80 characters, files about 300, functions about 30,
  British spelling. The repository is public: no client name, contact
  detail or secret, and no list of weaknesses in a pushed file.
- Never skip, loosen or delete a test. Never delete a folder. Do not
  edit `LEDGER.md`, `HANDOVER.md` or the ledger files under `org/`.

## Checks and proof

A failing test first for each rule above, with a planted fault. All
tests of the packages and tools you touched, `tsc --noEmit`, `next
build`, `npm run gen` then `npm run gen:check`, `npm run -s arabic`,
`node tools/check-lines.mjs`. The scripted run's output in
`lab/w-app-visuals/`.

## Report

Branch `claude/w-app-visuals`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request.
Commit and push after each finished item. Time limit three hours. Your
last message: what works, the command for the real run, tests, what is
left.
