ROLE: WORKER

# W-PACK-SCRIPTS: the checks in our guides really run

Read `docs/briefs/attachments/lean-rules.md`. Do the work yourself, no
sub-sessions, never read `HANDOVER.md` or `LEDGER.md`.

## Why

The guides carry check scripts (`skills/*/scripts/*.mjs`: Arabic text
hygiene, dialect markers, translated tells, headline and copy lines, search
titles, claims and so on). Our agents have no command line, and a worker
found no code in `packages`, `apps` or `tools` that runs them for an agent:
only their tests do. A guide says "the check runs on your text", and it does
not. The owner's rule: a rule that is only text is not done (5bc).

## Do

1. List every script of every pack in `docs/verification/pack-scripts.txt`:
   what it checks, what it takes in, whether any running step or tool calls
   it today (prove each by the call, not by name), whether another check of
   ours already does the same.
2. Wire the ones that judge a made piece into the step loop at the gate of
   the kind they belong to (an Arabic text, a caption, a headline, an ad, a
   page, a sound file): code runs it on the agent's output before the
   hand-off, the agent gets the finding in plain words and mends, a piece
   that still fails does not go on. One registry, one runner; reuse the gate
   and tool host we have. A script that needs input the step does not have
   says so; it never passes silently.
3. Scripts that repeat a check we run already are listed for removal, not
   removed. Scripts whose limits differ from `org/settled/ANSWERS.md` and its
   README follow the settled answer.
4. A test that fails when a pack gains a check script that no gate runs and
   no reason excuses.
5. Live proof: at least six kinds, one bad and one good piece each, through
   the real step loop with no paid model call; file the output.

The pack lanes are changing the guides now: do not edit `skills/**/*.md`,
name in your report the lines that should change. Branch
`claude/w-pack-scripts` from `claude/adoring-rubin-ijyjx6`, push only there,
no pull request. Suites side by side, `npm run check`, line length, never
weaken a test. Do not commit regenerated pool files. The list in 25 minutes,
90 in all. Report to session_013JoX2gufpA9B8Vif9hnGGA.
