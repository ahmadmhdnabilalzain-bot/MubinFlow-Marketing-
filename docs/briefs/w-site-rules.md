ROLE: WORKER

# W-SITE-RULES: three website rules follow the owner's words (5bb)

Read `docs/briefs/attachments/lean-rules.md`, then LEDGER.md at 5bb, 4jg,
4sh-44, 4in, 4nj only. Do the work yourself, no sub-sessions.

The owner: "black is not a rule. relax for 3d but eventually he need to pick
one of the 3 options. live 3d, film or 3d made in advance. doesnt have to be
exact but cant be slow so we optimize as much as possible".

1. **Black.** Every check, prompt clause, ban list, judge line and schema
   that refuses pure black or a near-black outside a band stops doing so, in
   websites, social pieces, logos, cards and picture prompts alike:
   `tools/lib/ui-bans.mjs` (pure-black, off-band-void), white-on-black in
   `ui-bans-rules-a.mjs`, `card-ban-text.mjs`, the site bar check (4jg), the
   pre-make clauses, `packages/**`, `docs/standards/ui-bans-3.md` and what
   else a search finds. Contrast rules stay. Pure white is not part of this.
2. **One of three.** A brand website passes when it carries live 3D, film,
   or 3D made in advance (a rendered sequence or stills from real models),
   and its plan names which and why. None fails; more than one is fine. The
   check reads the plan and the built page. Film or stills must be real
   made assets of the order, not a stock clip or a code-drawn shape. Live 3D
   keeps its own limits (pause, pixel ratio, still fallback).
3. **Speed.** `tools/lib/site-vitals.mjs`: the performance score is reported
   and never fails by itself; under 90 the report must list what was
   optimised and what still weighs most, and an empty list fails. The loading
   limits stay fails (main content 2.5 s, layout shift 0.1, blocking 200 ms),
   search and accessibility stay at 90. Add the optimising steps the builder
   must have done, checked where they can be read from the build: pictures in
   a modern format at the size shown, films compressed with a still first
   and loaded only when near, 3D files compressed, nothing heavy before the
   first screen, scripts split.
4. Texts that agents read (standards, website guide floor text in code)
   follow. The packs under `skills/` belong to the pack lanes: change there
   only `skills/website-guide/`, which no lane has started.

Tests first: each check seen failing under the old rule and passing under
the new one; a test that asserts an old rule is changed to the new and named
in your report. Live proof: run the changed checks on a real built page with
a black ground and a film, and file the output. Suites side by side, `npm
run check`, line length. Branch `claude/w-site-rules` from
`claude/adoring-rubin-ijyjx6`, push only there, no pull request; 75 minutes.
Do not commit regenerated pool files. Report to
session_013JoX2gufpA9B8Vif9hnGGA: per point what was, what is, the test.
