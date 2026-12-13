# task-visitor

Blind model visitors do the task. It stands in for usability
participants: no person is in the loop and every check is automated.

    MARKETING_VISITOR_LIVE=1 pnpm --filter ./packages/task-visitor visit \
      <build-dir|local-url> --task "Book a consultation for Tuesday." \
      --goal-form /book --field day=Tuesday --out <dir>

A visitor is a model session given only the task in plain words and
what a visitor sees: the address, the visible text and the controls in
view (role and visible name), and after each action a screenshot. It
answers one action at a time, in a fixed JSON shape through one tool,
`act`:

    {"do":"click","control":"Book a consultation"}
    {"do":"type","field":"Preferred day","text":"Tuesday"}
    {"do":"scroll","direction":"down"}
    {"do":"give_up","reason":"I could not find a booking page"}

Anything else is refused and counts as a wrong turn. Playwright-core
runs the action in Chromium. Only this machine is reachable: every
other address is aborted. A control is found by its visible name
(exact first, then one partial match); an ambiguous or missing name is
a wrong turn, said in words.

## The goal and the panel

The goal is checked by the harness after every action and never shown
to the visitor: a URL containing a text (`--goal-url`), a text on the
page (`--goal-text`), or a form sent to the local fixture
(`--goal-form /path`, with `--field name=value` to require values).
A form goal needs a build folder: the build is served on 127.0.0.1 and
keeps the forms posted to it, by visitor.

N visitors (default 5, `--n`) each get their own browser context and
model session and are blind to one another. The task passes when at
least the pass line reach the goal within the step limit: 4 of 5 by
default (`--pass`; four fifths for other sizes). `--steps` sets the
step limit (default 12), `--seconds` the time one visitor has
(default 180).

## What is recorded

Per visitor: time, steps, wrong turns (an action that did not work, an
action out of shape, or a click back to a page already seen), how it
ended (`goal`, `gave-up`, `limit`, `stopped`, `error`), the step log,
the screenshots, and where it stalled (step, address, reason, last
action). The panel adds the pass count, median steps and time of the
passes, total wrong turns and every stall. `report.json` holds all of
it; a table is printed.

## Model calls

Calls go through the `ModelSession` port of
`@payroll/marketing-runner`. The command runs live only with
`MARKETING_VISITOR_LIVE=1`; otherwise it prints that it skipped. The
tests use recorded answers (`tests/kit.ts`) on a local fixture site
(`tests/site`) and need only the pre-installed Chromium; they skip
with a reason when none is found.

A passing panel says the task can be done by a visitor that sees only
the page. It claims nothing about compliance or accessibility.
