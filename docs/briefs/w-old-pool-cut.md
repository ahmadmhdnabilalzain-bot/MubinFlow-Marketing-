# No agent reads the old knowledge pool

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 25 December 2026 (LEDGER 5dt): "there isn't a single agent or
anywhere in the code where those agents are linked to the old pool"; "we
don't delete it now yet, but there shouldn't be any agent connected to it
now. It's not a reliable source"; "it's not like optional, they can connect
or no, it's 100% no".

## What the old pool is

Every knowledge text the agents were given: `skills/` (all packs, templates
and the taste library in it), `knowledge-index/`, `org/knowledge-pool.json`,
`library/` where a pack reads it, and every copy built from them (generated
seat texts, plugin or agent files, prompt fixtures). The files STAY for now;
nothing in them is edited or deleted. Not the old pool: the owner's rules
(LEDGER and its service doors), `org/` data on agents, steps, services,
intake lines, `org/talk-content.json`, tool descriptions, `clean-pool/`.

## Goal

1. No seat, prompt, tool, search, index, MCP server, template loader or
   step hands an agent a text or a path of the old pool. The reading code
   itself goes (search over packs, the pool door, "open the pool first", the
   step that refuses without a pool record), with its tests, settings and
   mentions. No switch, no option, no fallback.
2. What an agent holds after it: who it is, its manager and colleagues,
   its duties, the steps and lists of its service, the owner's rules for
   it, how to talk, its tools. Where a role file sends it to a pack page,
   that line goes; a duty stays in plain words.
3. Code checks that read DATA kept in a pack (word lists, limits, sizes,
   templates code fills in) keep working: the data moves to `org/rule-data/`
   or beside its code, one file each, read whole by you, only what the code
   uses, listed for the lead with old path, new path, user. Advice, examples
   or craft text never moves. In doubt: list it, do not move it.
4. A step that cannot work without a page is named in the report with what
   it lacks. Do not write knowledge, and do not borrow it.

## The test: `tools/old-pool-cut.test.mjs`

- every file outside the old pool is searched for its paths, names and
  loaders; the few that may hold them (the later deletion, written history,
  the pool's own builders if they still must stand) are a short list with
  a reason each;
- every seat of the 23 agents, every kind of call: the prompt as really
  built is compared with the pool's text by passages of eight words, and
  its tools are listed: none opens the old pool; a try to open it is refused
  aloud;
- plant one link of each kind: the test must catch it; then take it out.

## How

Branch and base: named in the message that started you. Red first. Push
small and often, [skip ci]. Own tests and touched files' tests, typecheck
of touched packages; no whole-suite run, no model run, nothing paid.
`packages/host-prod/tests/six-orders.test.ts` is never run. Report: head,
what was cut, the moved data list, steps that now lack something, what is
not done.
