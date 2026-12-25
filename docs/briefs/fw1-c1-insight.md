ROLE: WORKER

# Fix wave 1, unit C1: insight and paid-media packs

Read `docs/briefs/fw1-common.md` first; its rules R1-R11, checks and
report apply.

## Every pack in scope

Read the whole pack (SKILL.md, playbooks, templates, references).
Bring every line in line with R1-R11 and with protocol section 10 as
it stands on your start branch: manager first (R4) wherever a line
sends something straight to the managing director; client's words
(R1) apart from instruction in data (R2); never items declined with
an alternative (R3); call forms and Hand-off rows (R8); reason words
(R9). Change the smallest text that makes a line right. Templates
with Hand-off rows: no condition inside a row, `by` a date or absent.

## Out of scope

`protocol/`, `tools/`, `org/`, `packages/`, and every pack not listed
here (other units own them). Regenerate `agents/` with `npm run gen`
and commit the result; the lead regenerates again when merging.

Branch: `claude/fw1-c1-insight`. Packs: `skills/marketing-analyst`,
`skills/trends`, `skills/marketing-strategist`,
`skills/performance-lead`, `skills/ppc-specialist`.

## Items

1. marketing-analyst: the lines that say the analyst shows or shares a
   live dashboard itself (SKILL.md near lines 73-76). Who owns that
   class is in `org/release-policy/`; the pack must name that owner
   and say the analyst asks for it.
2. social-media-manager: reading public social posts must match protocol
   section 13 exactly; internal trend papers may name competitors
   (only public output is limited).
3. marketing-strategist: a budget change proposal carries `amount`
   (R8); say so where the pack proposes one.
4. performance-lead: spend above a limit goes manager first (R4), never
   straight to a person or the client; a stop in another role's
   channel follows R5; the classes it asks other roles for (restart,
   launch) are named with their owners.
5. ppc-specialist: a regulated release is never unconditional; state
   the condition the protocol names.
