ROLE: WORKER

# Brief: point readers at the instructions in agent.md

## Goal

Every `agents/<id>/agent.md` is about 3,500 lines: some 3,300 lines of
front matter (tool definitions) and then about 180 lines of
instructions (pack router, house habits, owner rules, role, protocol
digest). A reader that opens the file from the top with a line limit
stops inside the front matter and never sees its instructions. Make
the start of the instructions findable from the first lines of the
file.

## Done when

- `tools/build-agents.mjs` writes, as the third line of every agent
  file (right after the `GENERATED` comment line, inside the front
  matter), a YAML comment of this form, with N the real 1-based line
  number of the `## Pack router` heading:
  `# INSTRUCTIONS START AT LINE N: read from line N to the end first.`
- N is computed, never hard-coded, and is right for every agent.
- `tools/build-agents.test.mjs` has a test that the comment exists on
  line 3 and that line N of the generated text is `## Pack router`.
- `npm run gen` has rewritten all 31 agent files; nothing else in
  them changed.
- `npm run check` passes (line length, org, packs, tests, gen up to
  date, sources).

## Scope

In: `tools/build-agents.mjs`, `tools/build-agents.test.mjs`,
`agents/*/agent.md` (generated only). Out: everything else. Do not
move or shorten the front matter; the platform reads it as is.

## Decisions made

- A comment line, not a new file: `tools/check-org` allows only
  `agent.md` under `agents/<id>/`.
- Lines at most 80 characters; British spelling.

## Checks

`node --test tools/build-agents.test.mjs`, `npm run gen`,
`npm run check`.

## Branch, time, report

Branch `claude/w-agent-start-line` from
`origin/claude/adoring-franklin-htqrwx`. Push only there; open no pull
request. Time limit 30 minutes. Report: the commit, N for two agents,
and the check output summary.
