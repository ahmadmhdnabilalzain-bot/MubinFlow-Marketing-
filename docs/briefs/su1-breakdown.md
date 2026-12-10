ROLE: WORKER

# Brief: the agent breakdown for the owner (unit SU1)

Read `CLAUDE.md` ("Worker" and "Everyone") first.

## Why

The owner asked (LEDGER 4ca): "i need the agents breakdown with their
updated knowledge and capabilities and actual comparison to a senior
human with 20 years of relative experience in that field. otherwise i
cant decide if they are good enough". LEDGER 4cb: this may be public,
weaknesses included. No client names, figures from clients, or
secrets.

The owner is a business person, not a technician. Write for them:
plain English, short sentences, British spelling, no file jargon in
the body text (file paths go in a small "Where it lives" line only).

## Inputs (read, do not edit)

- `docs/assessment/bars/<agent>.md`: what a 20-year senior owns.
- `docs/assessment/coverage/<agent>.md`: each bar bullet, its status
  before and after the build (Matches, Partial, Missing, Route), files
  and evals. Formats differ between agents: read each file, do not
  count by pattern alone.
- `docs/assessment/rating-<agent>.md`, `assess-*-ratings-*.md` and the
  `assess-*.md` files: the assessor's verdict before the build.
- `skills/<agent>/SKILL.md` and `agents/<agent>/agent.md`: what the
  agent is and which tools the app gives it.
- `org/` roster for the agent list (26 agents).

## Output (your files, nothing else)

`docs/assessment/breakdown/`:

1. `README.md`: the one-page summary. A table of all 26 agents: role,
   bar bullets, Matches before and after, still open (Partial,
   Missing), Route (needs a person in the room), and a one-line
   verdict from the scale below. Then the five gaps most agents share,
   and what would close each (a connector, a native reader, a key, a
   person). Then "How to read this" (below).
2. One file per department group, each under 300 lines:
   `leadership.md`, `strategy.md`, `performance.md`, `customer.md`,
   `creative.md`, `production.md`. Use the same grouping as the
   `assess-a` to `assess-f` files. Per agent:
   - What it does for a client (two lines).
   - What it now knows and can do: the senior bar, area by area, in
     plain words (not bullet-by-bullet copy of the bar).
   - Against a 20-year senior: where it is level, where it is ahead
     (speed, breadth, never forgets a checklist, works in Arabic and
     English), where it is behind (judgment from lived experience,
     relationships, being in the room, taste proven over years, tools
     it cannot touch).
   - What it cannot do without a person or a tool, named.
   - Verdict, on this scale: "Ready to work under review", "Ready for
     most work, named gaps", "Needs a person for core parts".
   - Where it lives: pack path, bar path, coverage path.

## How to read this (put this in README.md, in your words)

- "Matches" means the knowledge a senior uses is written in the pack
  and an eval question tests it. It is a claim about knowledge on
  paper. The evals have not yet been run against the live agent, so
  no score of real performance exists yet. Say so plainly.
- Nothing here is a claim of compliance, certification or regulator
  acceptance. Do not write any.

## Operations manager and late changes

Unit BB14 (operations-manager) may still be running when you start,
and unit HR1 changes the generation-specialist's model routing. Write
the other agents first. Before you finish, run
`git fetch origin claude/gallant-ptolemy-ow2xx9` and
`git merge --no-edit origin/claude/gallant-ptolemy-ow2xx9`. If
`docs/assessment/coverage/operations-manager.md` is there, write that
agent from it; if it is not, write the agent from its bar and rating
and mark its row "build in progress". Re-read the
generation-specialist coverage file after the merge.

## Checks

- `node tools/check-lines.mjs` passes (80 characters, all files).
- `npm run check` passes, or report exactly which test failed.
- grep your files for `workers.dev`, `sk-`, `compliant`, `certified`:
  no hits.

## Decided, do not ask

- Counts come from the coverage files. Where a coverage file does not
  give a clear before/after count, count from its text and say
  "counted by hand" in the README table footnote.
- Do not change any pack, bar, rating or coverage file. If you find a
  coverage file that disagrees with its pack, note it in your report,
  not in the public files.

## Branch, time, report

- Branch `claude/agent-breakdown`, from `claude/gallant-ptolemy-ow2xx9`.
  Push only there. Open no pull request.
- Time limit 60 minutes.
- Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
  send_message: files written, the README table, anything that did not
  add up, and the check output.
