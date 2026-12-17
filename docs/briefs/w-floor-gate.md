ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 4 hours.

Read LEDGER 4lm, 4lo, 4lc, 4kg, 4fq, 4kl first. The ledger is what
the owner wants; your job is to make the code do it. Agents decide
content; code enforces order and gates. Every rule you add has a
test that fails when the rule breaks: plant the fault, record the
failure, remove it, see it pass. File proofs and a live run (real
tool, realistic case, same day) in `lab/<branch-name>/`. Paid calls
only through `tools/lib/usage.mjs`, internal job, cap given below.
Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_.

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed (apps/web: add
`--exclude "tests/e2e/**"`), `node --test tools/*.test.mjs`,
`npm run -s check:a`, `npm run -s gen:check` (fix: `npm run gen`),
`node tools/check-lines.mjs`, validate-pack for any pack changed.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, tests and planted
faults, live run output path, cost, what is left.


# w-floor-gate: nothing below the floor (LEDGER 4mg)

Read LEDGER 4mg, 4dw, 4lk (blind bench), 4lc, 4ly (creative director
on gemini-4-carbon, sees pictures).

## Goal 1: the floor list in code

A registry (contract or marketing package, your call, exported as
`MARKETING_FLOOR_SITES`) of the 47 sites with url and sector, the
sectors and site list exactly as in docs/briefs/w-floor-a.md and
w-floor-b.md, and a function `marketingFloorFor(sector)` returning the
sector's sites, or the whole set when the sector has none. A test
pins all 47 urls (from LEDGER 4mg) so none can be dropped silently.
Map the intake's business sector (see the intake and council input
types) onto these sectors; an unmapped sector uses the whole set.

## Goal 2: the council knows the floor

The council's input packet names the client sector's floor sites and
the floor criteria file(s) under skills/web-developer/library/floor/
(being written now by w-floor-a and w-floor-b; until they land, the
packet names the sites and says criteria are pending, and a test
fails if a floor file for the sector exists but is not in the packet).

## Goal 3: the floor gate on pictures and pages

`marketingFloorJudge(...)`: shows the judge seat (gemini-4-carbon,
metered through the gateway, the creative director's seat) our
picture or page capture and live captures of three of the sector's
floor sites (tools/capture.mjs, desktop and phone, pictures in a temp
folder, never committed), unlabelled and in an injectable random
order. The judge scores each on: type, layout, imagery, motion (from
a short film where the capture has one), content clarity, speed (from
the capture's measures, not the model). Ours must be at least equal
to the lowest floor site on every criterion and to their median
overall; otherwise the verdict lists what falls short, and the work
goes back to its maker (concept pictures: generation step; pages: the
web developer's make step; at most 2 rounds, then held for the
operator). Wire it:

- after the concept pictures are made, before they are shown to the
  client or the owner;
- after the build's own checks (site-judge), before the client's
  final approval.

Record each verdict on the job (schema-checked). A test per rule,
with a planted fault each: ours below the lowest refused; below the
median refused; judge order injectable; no verdict means not shown;
the gate runs before the client sees anything.

## Live run

Run the gate on the pictures that exist (lab/client-zero, the
concept pictures already made, if any; otherwise a built page under
lab/) against live captures of three software floor sites; file the
verdict and cost. It may well say we fall short: report it plainly.

## Out of scope

The study files themselves (w-floor-a, w-floor-b), the council's
statement assignment (w-council), the chart, Stripe, domain-connect.

Budget: no cap (LEDGER 4md), metered. Branch: claude/w-floor-gate.

## Owner addition (LEDGER 4mi): the floor is the whole site

The floor sites are a reference for the whole site, not only the
pictures. Study, write the floor for, and judge on all of these:

1. type (families, scale, rhythm);
2. colour: the palette and how the colours are combined (ground,
   text, accent, contrast);
3. layout and grid, section order and spacing;
4. navigation and menus: the desktop menu, the phone menu (how it
   opens, what it holds), the footer, how a visitor gets to the
   action;
5. imagery and art;
6. motion and animation: page load, scroll, hover, transitions, and
   what still works with motion reduced;
7. interaction: buttons, links, forms and their states;
8. content clarity;
9. speed (measured);
10. the phone experience as a whole.

For the gate this means: the judge scores all ten points. Concept
pictures are scored on the points a picture shows (1, 2, 3, 5, 8,
and 4 where the menu is drawn); built pages on all ten, from live
captures with a short film for 6 and 7 and the phone capture for 4
and 10. The council's packet also passes the floor sites' notes on
all ten points to the makers (concept, design and build steps), so
the floor shapes the work before the judge sees it, not only after.
