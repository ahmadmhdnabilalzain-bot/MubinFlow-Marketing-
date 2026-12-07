# @payroll/marketing-pilot

The driver and the run page. It takes one client, in one folder outside
the repository, from intake to the next stop for a person, and shows
what happened on one static page. It can be stopped (even killed) and
started again.

## The run folder

```
<folder>/decisions.json   written by the owner or the lead, never here
<folder>/host/            Store, Files, Audit (packages/host-file)
<folder>/pilot/           entered.jsonl, walks.jsonl, runs/<task>.<n>.jsonl
<folder>/page/            index.html and pictures/
```

## Commands

- `pnpm --filter @payroll/marketing-pilot pilot run <folder>`: drives
  the client as far as the decisions file allows, prints in plain words
  what waits (for whom, and what the document says), builds the page.
  `MARKETING_PILOT_MAX_RUNS` bounds the agent runs in one go;
  `MARKETING_PILOT_CLAUDE` names the model client if it is not on the
  path. Sign-in from the environment (`CLAUDE_CODE_OAUTH_TOKEN`)
  reaches the client through the runner's short allowlist.
- `... pilot page <folder>`: builds the page only (the driver must not
  hold the folder).
- `pnpm --filter @payroll/marketing-pilot test`: scripted proofs, no
  model.

## Steps side by side

A walk takes the agent steps that are open now side by side, four at
most (`openPilot({ parallel })`; 1 is one at a time). Reviewers of one
document run together; two steps of one piece, or two that may spend,
never do. The client's run lease is kept renewed through a batch; a
refused renewal is tried once more, then the rest is left for the next
walk. The page's "What ran beside what" section groups the runs by
their times. `drive(p, d, { untilPerson: true })` stops only at a step
that waits for a person, never at a count of rounds, idle walks or
runs; the counts remain as options when it is unset.

## decisions.json

`client`, `period`, `people` (name to `{userId, name, role}`),
optional `platforms` (demo platforms to link), `intake` (website,
social links, notes, files by path inside the folder), `choices`
(fields put over the client's profile, content choice, period budget,
scope, settings), and `decisions`: each has a unique `id`, `by` (a name
under `people`) and `at` (when they gave it). Kinds: `plan` (with the
demo card reference), `approve-document`, `release-document`
(`artifact`, optional `version`, `key`, `proof`), `release` (`action`
is the action class, optional `item`), `review`, `pause`, `resume`,
and `expert-decides` (`end`, a date "YYYY-MM-DD": the client owner
lets the expert decide up to then; it calls
`switches.chooseExpert`). With it on file `standing` no longer
expands for piece documents (the product's own rule decides, and a
stop it causes says why); `standing` stays for the plan screen and
documents the rule does not cover. `intake.days` or `choices.days` is
the number of days the client asked for, kept as `days` on the period
budget, and the sizing the agents read follows it. A decision that
waits for what it answers (such as a plan whose documents are not
signed off yet) is reported as early, not as a fault. A decision
goes in only when what it answers waits, signed in as its
person; it goes in once. What cannot go in is printed with the reason.

## The page: Phase 1

`pilot page <folder>` also shows Phase 1: where the client stands
(28 and 90 days of its own public accounts), the leaders and their
figures, the gap to their median and best, and the targets by tier,
each figure with the stored reading it rests on (`index.html`, for the
operator). `client.html` is the client's own view: its accounts and its
targets, with no leader and no handle of one in it.

## What is taken for real

Each is off unless `decisions.json` names it (or `openPilot` is given
`sources`); every other platform stays the demonstration connector.

- `link`: `{ "instagram": { "env": "NAME_OF_VARIABLE" } }` links the
  client's own Instagram (or `facebook`) through Meta's connector,
  read-only, each run (the vault of a run does not outlive it).
  The file holds the NAME of the variable, never the token. A value
  shorter than 20 characters is refused as a stand-in unless the entry
  says `"placeholder": true`, which says the machine's network door
  supplies the real token.
- `sources.provider`: the data provider's token (TikTok, Facebook and,
  when the client has no Meta grant, Instagram).
- `sources.google`: Google's key (YouTube figures, the speed test and
  the maps source). `headerRead` lists the services whose key the
  network door puts in the header (`places` is read by Google's own
  page; `youtube` and `pagespeed` are refused until named).
- The host's public figures are then one port: Instagram through the
  client's own grant, else the provider, else a refusal naming both
  ways; TikTok and Facebook through the provider; YouTube through
  Google. `pilot.mapsSource` is Google's maps source for the field
  library (absent unless `sources.google` is named); the library keeps
  from it the place identifier and the day, and nothing else.
- Keys are sealed with the purpose `platform-token` under the holder
  `operator`, opened by the host's adapter capability for one call, and
  go out in a request header, never in an address.

## Options and parts not merged yet

`openPilot` takes `media` and `viewer` (a port, or a function of the
host's Files). Unset, the defaults are the studio's media
(`@payroll/marketing-media-studio`) and the frame viewer
(`@payroll/marketing-viewer-frames`, on the creative director's model,
its record in `pilot/viewer.jsonl`); `false` is the "off" form.
`session` is a model session per task, for tests. `sorter`, `classifier`
and `screen` set the intake sorter (a model's, `modelSorter(sdkAsk())`,
if unset), the classifier and the intake screen (made from the
classifier). `leaseSeconds` is 60 unless set.

## Known limits

- Sign-in is the host's in-memory identity (`test.identity.signIn`): a
  person named in the file is signed in by name; no password exists.
- The reader of intake files reads text, Markdown and CSV only.
- Payments and the connector are the demo forms; their state is not
  kept across a restart (the store's records are).
- The flagger's classifier, and so the intake screen, is the scripted
  one with no script unless one is given: the intake notes are then
  held as claims until a person looks.
