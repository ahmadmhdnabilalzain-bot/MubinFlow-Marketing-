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


# w-floor-d: floor sites for the sectors the owner's list misses

The owner's 47 floor sites (LEDGER 4mg) do not cover every sector
our clients are in. Your job: for each sector below, find three
sites that stand at the level of the owner's 47, study them the same
way, and add them as our own additions to the floor. Our additions
only raise the bar; they never replace or lower the owner's 47.

Read LEDGER 4mg and 4dw, skills/web-developer/library/craft/
study-set.md, and docs/briefs/w-floor-b.md (the way each site is
studied; follow its "For each site" section exactly).

## Your sectors (sector id, then what it covers)

construction (contractors, engineering, fit-out);
interiors-architecture (interior design, architects, furniture);
logistics (freight, couriers, warehousing); finance (accounting,
audit, insurance brokers, payments); consultancy (management, HR,
marketing and other professional services); fashion-jewellery
(fashion, abayas, jewellery, perfume, watches retail);
industrial (manufacturing, trading, industrial supply).

## Finding the sites

For each sector, list five to eight candidates from award galleries
(Awwwards, CSS Design Awards, Godly, Siteinspire, Lapa Ninja) and
from the best-known firms in the sector, with at least one UAE or
Gulf business per sector where one exists. Capture each candidate
(tools/capture.mjs desktop and phone). Keep the three strongest:
each must be, in your own honest grade, at the level of the owner's
sites on type, layout, imagery, motion, content clarity and speed
(measured). Drop any that is slow, broken on phone, or a template.
Write why each kept site was kept and why each dropped one was
dropped. The lead will later run each kept site through the floor
gate against the owner's set; one that scores below their median is
dropped then, so do not keep a weak one to fill a slot.

## Output

- skills/web-developer/library/floor/added/<sector-id>.md, one per
  sector: the three sites studied as in w-floor-b, then "the floor"
  for the sector (three to six criteria);
- skills/web-developer/library/floor/added/sources-d.md: every url
  looked at, kept or dropped, with the date;
- lab/w-floor-d/candidates.json: [{"sector","url","kept","why"}];
- npm run gen, then validate-pack skills/web-developer.

Not yours: the owner's floor files (floor/*.md outside added/),
the registry and gate code (w-floor-gate), any index, any other
pack. No picture, text or code of theirs is committed.

Budget: no cap (LEDGER 4md); captures cost nothing; report any paid
call through usage.mjs.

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
