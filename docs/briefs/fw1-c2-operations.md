ROLE: WORKER

# Fix wave 1, unit C2: operations and client packs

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

Branch: `claude/fw1-c2-operations`. Packs: `skills/project-manager`,
`skills/quality-reviewer`, `skills/operations-manager`,
`skills/client-onboarding`, `skills/account-manager`,
`skills/costing-analyst`.

## Items

1. project-manager: the line that sends a skipped sign-off to the
   operations manager at once (SKILL.md near line 78) follows R10 and
   R4 instead; "tell the owner" of a stopped channel means R5.
2. quality-reviewer: holding a piece versus a judge's accept or refuse
   must agree with the protocol; the disclosure template's Hand-off
   rows must match the brief it answers (no extra third row); a
   judge record names its fields as the host catalogue does.
3. operations-manager: the questionnaire template must not say the
   account manager sends it unless org data says so; sending a project
   plan to the client is a class with an owner: name it.
4. client-onboarding: the risk-flag playbook must not allow "no paid
   work until approvals" where the protocol says ask once; the triage
   playbook must not "escalate to no one" (R1, section 11); a
   client's note is R1, not R2.
5. account-manager: work needed from another role goes through that
   role's manager, not a consult; a change order's new version has a
   reviewer and signer (name them from org data); the signed order is
   sent by its own class; a new client user signs in with email and a
   one-time code only.
6. costing-analyst: an extra revision round is a change order paid
   first; a rate move above the playbook's threshold goes manager
   first.
