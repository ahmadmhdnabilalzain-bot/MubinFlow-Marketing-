ROLE: WORKER

# Fix wave 1, unit C4: channel and web packs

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

Branch: `claude/fw1-c4-channels`. Packs:
`skills/social-media-manager`, `skills/community-manager`,
`skills/crm-email-specialist`, `skills/cro-specialist`,
`skills/gulf-reader`, `skills/arabic-editor`,
`skills/seo-specialist`, `skills/web-developer`.

## Items

1. social-media-manager: an expired held post follows R7; reason words
   follow R9 (a never item or limit is `outside-policy`, not
   `other`); `builtFrom` lists only sources used.
2. community-manager: a regulated question (for example medical) goes
   manager first (R4), not straight to the managing director beside the
   account manager; fix the digest-style lines, the never line and the
   complaints playbook to match; SKILL.md routes to the triage
   playbook when the client handles replies; a reply worded
   differently from a listed class is outside the listed classes; the
   community-rules template states the moderation classes.
3. crm-email-specialist: protective acts follow R6.
4. cro-specialist: R10 (record a review only for a task given; after
   two returns the signer decides); a price change inside a test is
   `outside-policy`.
5. gulf-reader: a level-1 finding follows R4 (manager first).
6. arabic-editor, seo-specialist, web-developer: the shared items
   only; web-developer names the standing releases it owns.
