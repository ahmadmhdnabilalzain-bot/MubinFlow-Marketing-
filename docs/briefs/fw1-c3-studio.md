ROLE: WORKER

# Fix wave 1, unit C3: studio and design packs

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

Branch: `claude/fw1-c3-studio`. Packs: `skills/film-editor`,
`skills/colourist`, `skills/creative-director`,
`skills/logo-designer`, `skills/sound-designer`,
`skills/compositor`, `skills/generation-specialist`,
`skills/graphic-designer`, `skills/business-kit-designer`,
`skills/copywriter`.

## Items

1. film-editor: the rough-cut template has no conditional consumer
   row (R8); the playbooks on draft previews and on class A changes
   after picture lock say exactly what the protocol says, no looser.
2. creative-director: remove "where they own the placement" or make it
   exact; the brand-guidelines signer is the one org data names; a
   client's note is R1, not R2; reviewers per signed kind come from
   org data.
3. logo-designer: standing release owners and consumers of its
   artifacts named from org data; a work for review goes "for review"
   to its signer.
4. generation-specialist: R1 versus R2 stated where the pack handles
   notes in briefs.
5. copywriter: a final `task_update` carries a note and, for a never
   item, the alternative (R3); `builtFrom` lists only what the piece
   was built from; escalate only where R1-R5 say so.
6. business-kit-designer and every pack here: a `done` carries a
   `ref` only to what the task made (R8); a widening of scope is the
   client's decision.
7. colourist, sound-designer, compositor, graphic-designer: R11 ("not
   checked") and R10 where they review or are reviewed.
