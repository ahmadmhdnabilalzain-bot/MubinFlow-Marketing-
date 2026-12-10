ROLE: WORKER

# Brief: two more artifacts in `org/` (J3)

Branch `claude/w-artifact-ids-2`. Sonnet. 60 minutes.

Unit J2 added `effectiveness-case`; read its commits on the
integration branch (`git log --oneline -- org/artifacts.json`) and
follow exactly the same path for two more artifacts: entry in
`org/artifacts.json`, lifecycle stage and order, service, template
registered in `org/packs.json`, schema in `packages/contract/src`,
registration in `marketing-stage-results.ts`, fixture and schema
test, then `npm run gen`.

## disclosure-record (quality-reviewer)

- The template and three examples already exist in
  `skills/quality-reviewer` (`templates/review-disclosure-record.md`,
  `examples/disclosure-record-*.md`); the schema follows them.
- Placement: mirror `review-decision` exactly (stage, cadence,
  service, client approval, release), because a disclosure record is
  written beside each review decision. Producer quality-reviewer.

## security-questionnaire-answers (operations-manager)

- Write the template and one example in `skills/operations-manager`
  (`templates/`, `examples/`), on the pattern of its other templates,
  and link both from its `SKILL.md`. Sections: the buyer's question
  list as received; the answers (what the agency holds and does not
  hold, data processing roles and sub-processors including the model
  providers, retention and deletion, breach notice, transfer basis,
  residency); what is not claimed (no certification); open items;
  sign-off by a person. Cite `skills/compliance/data-protection.md`
  for every legal point.
- Placement: mirror `proposal` (stage, service, client approval,
  release), because both are answered for a buyer before a contract.
  Producer operations-manager; signed off by managing-director.

## Checks

```
pnpm install --frozen-lockfile
node tools/validate-pack.mjs --all
node tools/check-lines.mjs
node tools/check-org.mjs
npm test
npm run gen
npm run gen:check
```

And in `packages/contract`: `npx vitest run` and
`npx tsc --noEmit -p .`. All must pass. Fictional clients only.
Push only to your branch; no pull request. Report to the lead
session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message (head
commit, each check, any departure from this brief and why), and
repeat it as your final message.
