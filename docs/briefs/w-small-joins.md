ROLE: WORKER

# Brief: two small joins

Two branches from the mastery build cannot merge as they stand. Each
unit below is one worker. Both use the checks at the end.

## Unit J1: creative-director, parts A and B

Part A is on `claude/mb-creative-director` and part B on
`claude/mb-creative-director-b`. Both edited `SKILL.md`, `sources.md`
and `docs/verification/creative-director.md`, and both numbered new
sources from the same starting point, so the ids clash.

1. Cut `claude/mb-creative-director-join` from
   `origin/claude/mb-creative-director`, then merge
   `origin/claude/mb-creative-director-b`.
2. **sources.md:** keep A's ids. Give each source that only B added
   the next free id after A's highest. Change every `[S<n>]` cite in
   B's files to match. A source that both added under different ids
   keeps A's id. Check that every cite resolves to the right title.
3. **SKILL.md:** keep every router line from both parts, at most 150
   lines. Shorten wording rather than drop a route.
4. **Verification note:** keep both dated sections.
5. Scope: `skills/creative-director/`, `evals/creative-director/`,
   `docs/verification/creative-director.md`, the pack's generated agent
   file.

## Unit J2: the effectiveness-case artifact

`skills/marketing-analyst/templates/effectiveness-case.md`, on
`claude/mb-marketing-analyst`, fails validate-pack because
`org/artifacts.json` has no artifact `effectiveness-case`.

1. Cut `claude/w-artifact-ids` from
   `origin/claude/gallant-ptolemy-ow2xx9`, then merge
   `origin/claude/mb-marketing-analyst`.
2. Add the artifact `effectiveness-case` to `org/artifacts.json`.
   Follow the schema and the existing entries. Name marketing-analyst
   as its owner, and take the sections from the template's headings.
3. Run `npm run gen` if the generated files change, and commit them.
4. Scope: `org/artifacts.json`, the marketing-analyst pack, and the
   generated files.

## Rules for both units

- Make no new claims and add no new sources beyond the renumbering.
- Every line is at most 80 characters. Use British spelling.

## Checks

```
pnpm install --frozen-lockfile
node tools/validate-pack.mjs --all
node tools/check-lines.mjs
node tools/check-org.mjs
npm test
npm run gen:check
```

## Time and report

About 45 minutes. Push only to your unit's branch, and open no pull
request. Report to the lead session,
`session_013JoX2f6CmJZ8tHqNeYqcwr`, and repeat it as your final
message. Include:

- the head commit;
- the result of each check;
- for J1, the old-to-new id map for B's sources.
