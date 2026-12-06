# Brief: stage 2, unit D3: which documents can be released

ROLE: WORKER

Branch: `claude/s2-d-order-release` (continue on it after merging the
integration branch). Lead: the session that started you. Time limit:
25 minutes. Open no pull request.

## Goal

The workflow rules must know which kinds of document are ever
released (sent to the client, made public, put into force as a
standing rule set) and which stay inside the agency. The templates
already say it: the standard (section 3, version 6) lists `released`
as a status only where the template has a `Release` line. Put that
fact in the order data, keep it true by a check, and carry it into
the generated constants.

## Work

1. `git fetch origin claude/zen-fermi-i987q2 && git merge --no-edit
   FETCH_HEAD`.
2. For every artifact, read `skills/<producer>/templates/<id>.md`:
   inside its fenced block, does the header have a `- Release:` line?
   Add `"release": true` or `"release": false` to the artifact's row
   in `org/lifecycle/<stage>.json`.
3. `tools/check-org.mjs` (tests first): fail when a row lacks
   `release`, or when it disagrees with the template's header; and
   fail when a row has `clientApproval` other than `none` and
   `release: false` (a document the client approves is released).
   If that last rule fails on real data, do not change a template:
   report the artifacts.
4. `tools/gen-policy.mjs` and its test: carry `release` into
   `MARKETING_LIFECYCLE`; run `npm run gen` and commit the generated
   files.

## Limits

Touch only `org/lifecycle/`, `tools/check-org.mjs`, `tools/lib/`,
`tools/gen-policy.mjs`, test files under `tools/`, and the generated
`packages/contract/src/marketing-lifecycle.ts`. Do not edit `skills/`.

## Checks

`node --test tools/*.test.mjs`, `node tools/check-org.mjs`,
`npm run gen:check`, `node tools/check-lines.mjs`,
`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r test`.

## Report

Send the lead a message, and repeat it as your final message:
`s2-d3: pushed <sha>`; each check's result; the list of artifacts
with `release: true`; any artifact where the client approves but the
template has no Release line; deviated and why. End commit messages
with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
