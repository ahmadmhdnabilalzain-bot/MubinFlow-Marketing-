# U-no-property: property is not served; one sector document

ROLE: WORKER

Branch `claude/u-no-property`, from `claude/adoring-franklin-htqrwx`
(at or after `cce3af0c`). Time limit 90 minutes. Push within 45
minutes. Open no pull request. Report to the lead session
`session_01CnH9wt6XhAcUhHV3HNiWX3` with `send_message`: files changed,
files removed, checks with output.

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4gk, 4gh, 4gi,
4ga.

## Decisions already made (owner, LEDGER 4gk)

1. Property is not served: no developer, broker, leasing agent,
   property-management or holiday-home client. "Property" means a
   business whose marketing sells or lets property. Interior design,
   fit-out, home services, construction suppliers and hospitality are
   not property and stay.
2. Clinics, finance, food and education stay. At intake the agency
   asks for the one sector document that settles the matter (an
   advertising approval, a permit, a regulator licence) and carries on
   once it is attached. Name the document per sector where the pack
   already names it; invent none.
3. A property enquiry gets one polite sentence at intake that the
   agency does not take property work; the dashboard does not list
   it. It is not escalated to anyone (4gi).

## Work

- Find property material: `grep -rln -i "real.estate\|rera\|trakheesi\|
  holiday.home\|broker\|off-plan\|developer launch" skills evals`
  (read each hit: "broker" or "developer" can mean something else).
- Remove `skills/industry-playbooks/real-estate.md` and
  `skills/copywriter/frameworks/sector-real-estate.md`; split
  `lead-platforms-property-auto.md` so only the motoring part stays
  (rename it, fix every link). Fix every index, SKILL.md table,
  sources list and link that pointed at removed text.
- Worked examples, scenarios and eval cases whose client is a
  property business: change the client to a served sector when the
  lesson still holds, otherwise remove the case and keep counts and
  rubrics consistent. Generic uses of the word "property" (CSS,
  JSON, data) are not this unit.
- `skills/client-onboarding`: add rule 3 to intake, and rule 2's
  "one sector document" question to the question bank and the
  regulated-launch path.
- Out of scope: `org/`, `packages/`, `protocol/`, `docs/plan`,
  `LEDGER.md`, `HANDOVER.md`. `agents/*/agent.md` is generated:
  change sources, run `pnpm gen`, keep `gen:check` clean.

## Checks

`pnpm install --frozen-lockfile`; `node tools/validate-pack.mjs --all`;
`node tools/check-lines.mjs`; `node --test tools/*.test.mjs`;
`pnpm gen:check`; and the grep above showing no property-client hit
left. Paste the outputs in the report.
