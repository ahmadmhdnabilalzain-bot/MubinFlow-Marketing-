ROLE: WORKER

# Fix wave 1, unit D: moderation classes in the standing check

Read `docs/briefs/fw1-common.md` first for checks and report.
Branch: `claude/fw1-d-moderation`.

## Goal

`org/release-policy/standing.json` requires a standing release to
state "moderation classes", and
`packages/engine/src/marketing/standing-cover.ts` lists the word, but
nothing checks a moderation action's class against the classes the
standing release lists. Done when a moderate-comment action is covered
only if its class is one the standing release names, anything else
fails closed, and tests prove both.

## In scope

`packages/engine/src/marketing/standing-cover.ts`, its tests, and a
new small module beside it if a function would pass 30 lines.

## Out of scope

Everything else, including `org/` and `skills/`.

## Steps

1. Read how standing cover is decided today and how item words are
   matched for other classes.
2. Move "moderation classes" to the item-word handling used for the
   moderate-comment-in-listed-classes class; match the action's class
   against the listed classes; no match, no listing, or a missing class
   on the action means not covered.
3. Tests: listed class covered; unlisted class refused; no list
   refused; action without class refused.
4. Run the engine package's tests (`pnpm -C packages/engine test` or
   the script its `package.json` names) and `bash tools/lead-checks.sh`.
