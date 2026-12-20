ROLE: WORKER

# FIX-4FQ: the briefing playbooks name other countries

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

Owner rule 4fq: UAE only; no other country's law, calendar, regulator,
market or dialect in any pack, agent or exam. The test "no pack gains
a mention of another country" flags
`skills/social-media-manager/playbooks/briefing-*.md` (they came from
the W-BRIEFING merge). Find the test (`grep -rl "another country"
tools`).

## Done when

1. Every flagged line is rewritten to the UAE (Emirati Arabic, Modern
   Standard Arabic or English; UAE platforms, calendar and market) or
   removed when it has no UAE meaning; the playbooks still teach the
   same briefing method.
2. The test passes, unchanged. `node tools/validate-pack.mjs
   skills/social-media-manager` passes. The briefing tests still pass
   (`ls tools | grep -i briefing`).
3. `node tools/check-lines.mjs`.
4. Live proof (4kg): one real briefing-chat turn through the door,
   1 to 2 calls, line in `docs/verification/fix-4fq.txt`.

## Scope

In: `skills/social-media-manager/playbooks/briefing-*.md`. Out:
everything else, the test included.

## Branch and report

Branch `claude/fix-4fq` from `origin/claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 40 minutes. Report:
lines changed and the test outputs.
