ROLE: WORKER

# Brief: one piece for every platform, and three pack corrections (PF1)

## Goal

1. Owner rule `LEDGER.md` 4df: a post is made once and published on
   each platform in that platform's size; resizing is reframing,
   cropping or extending the same piece, never a new idea or a new
   generation per platform; the copy keeps the same message, trimmed
   only to fit each platform's limits. Sweep every pack that plans,
   writes, designs, produces or publishes content, and change any
   rule, template, checklist, example or eval that says or assumes
   separate content per platform. Add the rule where a pack is silent
   and should state it.
2. Hashtag limits: some files give Instagram a ceiling of 30
   hashtags (for example `skills/platform-specs/quick-reference.md`
   line 41). Check the current limit on Instagram's own help or
   announcement pages, date it, and correct every file that states
   the old number.
3. `skills/scrapecreators/firecrawl-route.md`: Firecrawl is not part
   of the product (the owner dropped it). Rewrite the file so no
   route depends on Firecrawl, or remove it and its links if nothing
   remains, and fix the links that pointed to it.

Done when every changed claim is sourced or follows a ledger rule,
each changed pack's evals still test the right thing (update the
scenarios that tested the old rule), and the checks pass.

## Files

In scope: `skills/**` and `evals/**`, and regenerated
`agents/*/agent.md`. Out of scope: `skills/generation-specialist`,
`skills/motion-design` (other units work there), everything outside
`skills/`, `evals/` and `agents/`.

## Checks

- `pnpm install --frozen-lockfile` if `node_modules` is missing
- `node tools/check-lines.mjs`
- `node tools/check-org.mjs`
- `node tools/validate-pack.mjs --all`
- `npm run gen:agents`, then `npm run -s gen:check`
- `node --test tools/*.test.mjs`

## Time, branch, report

120 minutes. Branch `claude/pf1-one-piece`; push only there; no pull
request. Report to the lead with `send_message`: the files changed,
the hashtag source and date, what happened to the Firecrawl file, and
the check results.
