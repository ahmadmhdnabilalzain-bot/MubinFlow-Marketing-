ROLE: WORKER

# Brief: raise the SKILL.md line limit to 250

## Goal

Role packs are about to grow by 20 to 25 capabilities each (LEDGER
4cc). Every file must stay linked directly from `SKILL.md`, and several
`SKILL.md` files already sit at the 150-line limit. Raise the limit
for `SKILL.md` to 250 lines. Every other rule stays as it is: other
files at most 300 lines, links one level deep, every file named in the
router.

Why 250: Anthropic's guidance for Agent Skills keeps the `SKILL.md`
body under 500 lines and every reference one level deep from it. 250
keeps the router short enough to scan while leaving room for the new
files.

## Done when

- `tools/lib/files.mjs`: `checkLength` uses 250 for `SKILL.md`.
- `tools/validate-pack.test.mjs`: the length test for `SKILL.md` checks
  that 251 lines fail and that 250 pass.
- `docs/standards/knowledge-pack.md`: the line that says `SKILL.md` at
  most 150 says 250. Search the rest of `docs/standards/` and
  `docs/briefs/wave-3.md` for "150" used as the `SKILL.md` limit and
  change those too; leave every other "150" alone.
- `node tools/validate-pack.mjs --all`, `node tools/check-lines.mjs`,
  `node tools/check-org.mjs`, `node --test tools/*.test.mjs` and
  `npm run gen:check` pass.

## Scope

In: the three files above, plus any brief or standard that states the
150 limit. Out: every pack under `skills/`, `org/`, `packages/`.

## Branch, time, report

Branch `claude/w-router-limit`, from the integration branch. Push only
there; no pull request. 20 minutes. Report to the lead session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message: branch, head
commit, checks run with results, every file changed.
