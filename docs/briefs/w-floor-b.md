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


# w-floor-b: study the floor sites (LEDGER 4mg), part b

Read LEDGER 4mg and 4dw, and skills/web-developer/library/craft/
study-set.md (how the 20 ceiling sites were studied: own words,
technique, the art it rests on, nearest recipe, honest grade, no
copying, no screenshots kept).

## Your sites (https)

Consumer goods: ouraring.com, eng.polene-paris.com, arcteryx.com,
unimaticwatches.com, aardvarkbookclub.com, meritbeauty.com,
daydream.ing, und-ny.com. Food and drink: deltacafes.com,
casamalka.com, thunderbuns.nl, finedinemenu.com/en/. Law: alhlaw.com,
podhurst.com, bicklawllp.com. Health: onemedical.com, asktia.com,
parsleyhealth.com, mavenclinic.com, nm.org. Property: compass.com,
agentfrank.ae. Events and culture: c2montreal.com,
awwwards.com/sites/bbf, awwwards.com/sites/offfforum,
awwwards.com/sites/susie-jay-a-journey-of-love (for the three Awwwards
pages, study the site each page presents, reached from that page).

The sector given is a first guess: correct it if the site says
otherwise, and say so in the report.

## For each site

Capture it with our own tools (tools/capture.mjs desktop and phone,
tools/web.mjs read and map for structure, tools/render-text.mjs where
it renders only in a browser). Look at the pictures yourself, then
delete them: no picture, text or code of theirs is committed. Write,
in our own words:

- what the page does first (the first screen: message, picture,
  action) and the order of its sections;
- type (families by kind, scale, rhythm), colour, layout grid,
  imagery and art (photo, 3D, illustration, film) and what it costs
  to make;
- motion and interaction, and what still works with motion reduced;
- content clarity: how fast a stranger knows what is sold and to
  whom; proof used (numbers, logos, cases, faces);
- speed as measured (load and largest paint from capture);
- **the floor**: three to six concrete things a page of this sector
  must at least do to stand next to this one (the criteria the gate
  will judge on);
- what we must never take from it (its brand, words, pictures).

Where something could not be seen, write "not checked".

## Output

skills/web-developer/library/floor/ files:
consumer.md, food-drink.md, law.md, health.md, property.md,
events.md, one section per
site, plus a short "the floor for this sector" list at the top of each
file merging the per-site floors. Every line at most 80 characters;
split a file that would pass 300 lines (-2, -3). Each site's source is
cited in skills/web-developer/sources.md as the pack standard requires
(docs/standards/). Then `npm run gen`, validate-pack for web-developer,
and the usual checks.

Do not edit the index or any code: the lead and w-floor-gate link the
files. Budget: no paid model calls; capture only. Branch:
claude/w-floor-b.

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
