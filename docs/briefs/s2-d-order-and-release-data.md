# Brief: stage 2, unit D: order and release data

ROLE: WORKER

Branch: `claude/s2-d-order-release`. Lead: the session that started
you. Time limit: 60 minutes. Open no pull request. Do the work
yourself; no web research is needed.

## Goal

Two data files that say, for the whole agency, what the 17 packs say
one by one: the order in which hand-off documents are made, and who
may do what without a person at each release level. Stage 2's workflow
code is written against these files, so they must be complete, exact
and checked by a tool.

Done when both files exist, `node tools/check-org.mjs` validates them
and passes, the tests you add pass with the existing ones, and your
report lists every place where two packs disagree.

## Read first

`CLAUDE.md`; `docs/standards/hand-offs.md` (all of it: sections 1, 2
and 4 are what you encode);
`docs/superpowers/plans/2026-12-06-plan-2-agents-and-workflow.md`
(unit D); `org/org.json`, `org/artifacts.json`; then, for each of the
17 role packs under `skills/` (the ids in `org/org.json`): the
`## Acting alone` section of `SKILL.md`, the header and `Built from`
line of every file in `templates/`, and the Inputs line of every
playbook. Read `tools/check-org.mjs`, `tools/lib/org.mjs` and
`tools/check-org.test.mjs` for the style of the checker.

## File 1: `org/lifecycle.json`

```
{
  "note": "<one line: what the file is and where its rules come from>",
  "artifacts": {
    "<artifact-id>": {
      "needs": [
        { "artifact": "<artifact-id>", "status": "signed-off" }
      ],
      "cadence": "once" | "per-campaign" | "weekly" | "monthly" |
                 "quarterly" | "on-event",
      "versions": ["v1 before the strategy", "v2 after it"]
    }
  },
  "order": { "<stage-id>": ["<artifact-id>", "..."] }
}
```

- One entry for every artifact in `org/artifacts.json`, no more.
- `needs`: what must exist before work on the artifact starts, and in
  which status at least (`draft`, `signed-off` or `released`; use
  `signed-off` when the needed artifact has a signer and the packs do
  not say otherwise; for an artifact with no signer use `draft`). Take
  it from the producer's template (`Built from`) and playbook Inputs,
  then check it against section 4 of the hand-offs standard, which
  wins. An input that is useful but not required is left out.
- No cycles. The measurement plan and the strategy need each other
  only through versions: the strategy needs `measurement-plan` (v1);
  write v2's extra need (`marketing-strategy`, signed-off) in a second
  key `needsV2` on `measurement-plan`. Use `versions` only there.
- `cadence`: from the producer's pack; `on-event` for documents made
  when something happens (an escalation, a change order, a work
  request, a review decision).
- `order`: for each stage in `org/org.json` (`stages` and
  `supportStages`), the stage's artifacts in the order they are first
  made. It must agree with `needs`.

## File 2: `org/release-policy.json`

```
{
  "note": "<one line>",
  "default": 1,
  "classes": [
    {
      "id": "<kebab-case>",
      "what": "<the action, in plain words>",
      "owner": "<agent-id>",
      "kind": "public" | "paid" | "sent-to-people" | "live-change" |
              "sent-to-client" | "internal",
      "level0": "alone" | "person",
      "level1": "alone" | "standing" | "person",
      "level2": "alone" | "standing" | "person",
      "standing": "<standing-release id or null>",
      "safeStop": true | false,
      "from": ["skills/<pack>/SKILL.md"]
    }
  ],
  "standingReleases": [
    {
      "id": "<kebab-case>",
      "name": "<plain name>",
      "owner": "<agent-id that works inside it>",
      "basedOn": "<artifact-id or null>",
      "mustState": ["audience", "limits", "hours", "end date"],
      "fromLevel": 1 | 2
    }
  ],
  "never": [
    { "id": "<kebab-case>", "what": "<what is never automatic>",
      "from": ["docs/standards/hand-offs.md"] }
  ]
}
```

- One class for every distinct action that any of the 17
  `## Acting alone` sections places in a column. Two packs describing
  the same action share one class and both appear in `from`. Internal
  work (read, analyse, draft, hand off inside the agency, sign off) is
  a small number of `internal` classes, `alone` at every level.
- The values per level follow the pack's columns and section 2 of the
  standard: "prepared for a person's release" is `person`; "inside a
  standing release" is `standing` from the level the pack or the
  standard gives; nothing with kind `public`, `paid`,
  `sent-to-people`, `live-change` or `sent-to-client` is `alone` at
  level 0 or 1.
- `safeStop: true` only on a class whose owner owns a live channel
  and whose pack states a stop rule; a stop is its own class
  (for example `pause-own-campaign`), `alone` at every level.
- `standingReleases`: the ones section 1 of the standard names and
  the packs describe (a released content calendar, an approved message
  flow, reply rules, budget and bid limits, a maintenance mandate, a
  routine-report release, and any other a pack defines), each with
  what it must state, taken from the packs.
- `never`: the list in section 2 of the standard, plus every "never"
  from a pack that is about release (not craft rules).

## Where packs disagree

Do not settle a disagreement yourself. Encode the stricter reading,
and list the disagreement in your report: the action, each pack's
file and line, what each says, and what you encoded. The lead decides
and you may be asked for a second commit.

## The checker

Extend `node tools/check-org.mjs` (new modules in `tools/lib/`, tests
first, same style and limits as the existing ones) so that it fails
when:

- `lifecycle.json` lacks an artifact of the catalogue or names one
  that is not in it; a `needs` entry names an unknown artifact or
  status; the `needs` graph has a cycle; `order` omits or repeats an
  artifact of its stage, or lists one before something it needs in
  the same stage;
- `release-policy.json` has a class whose `owner` is not an agent, a
  `standing` that is not a standing-release id, an outward `kind` that
  is `alone` at level 0 or 1, a level value outside the lists above,
  a duplicate id, or a `from` path that does not exist; a standing
  release whose `basedOn` is not an artifact id or null.

## Limits

Touch only `org/lifecycle.json`, `org/release-policy.json`,
`tools/check-org.mjs`, new files under `tools/lib/` and new or changed
test files under `tools/`. Do not edit `org/org.json`,
`org/artifacts.json`, `org/packs.json`, `skills/`, `evals/`, `docs/`
or `package.json`. If a pack is wrong or silent on something the data
needs, encode the standard's reading and report it. Every line at
most 80 characters; JSON indented by two spaces; British spelling.
If a rule here cannot be met, stop and report.

## Checks

`node --test tools/*.test.mjs`, `node tools/check-org.mjs`,
`node tools/check-lines.mjs`: all pass before you push.

## Report

Send the lead a message, and repeat it as your final message:
`s2-d: pushed <sha>`; results of the three checks; counts (artifacts
with needs, classes by kind, standing releases, never rules); the
disagreements between packs, numbered, each with file and line on
both sides and what you encoded; actions a pack never placed; what the
standard is silent on; skipped or could not do; deviated and why.
End commit messages with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
