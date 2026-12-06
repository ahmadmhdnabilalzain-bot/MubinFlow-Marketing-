# Plan 1: knowledge packs (stage 1 of 4)

**Goal:** give each of the 17 agents the knowledge of a senior
practitioner, in 25 packs that pass the checker, a review and the
evals.

**Approach:** one Sonnet 5.5 sub-session per pack, each on its own
branch, built to one standard from one brief; the lead monitors every
five minutes, reviews, sends fixes back and merges into the integration
branch.

**Spec:**
`docs/superpowers/specs/2026-12-06-marketing-agency-module-design.md`.
**Standard:** `docs/standards/knowledge-pack.md`.
**Briefs:** `docs/briefs/<pack-id>.md`.

## Global constraints

- Every line at most 80 characters; no file over 300 lines.
- Every changeable fact cited to a page opened that day, or tagged
  `[judgment]` or `[unverified]`.
- Fictional clients only; no secrets; British spelling.
- No claim of compliance, certification or regulator acceptance.
- Sub-sessions push only to `claude/kb-<pack-id>`; no pull requests.

## Review focus

The failures most likely to reach a client, and the gate that owns
each:

1. A confident wrong fact about a law or a platform limit. Independent
   review opens a sample of sources per pack; all of `compliance`.
2. Generic advice that passes the checker. The lead reads against the
   senior test; the evals grade it.
3. An automated action with no release rule. Each brief names the
   stop; review confirms every "auto" task has one.
4. Packs that disagree with each other (a KPI defined two ways).
   Cross-pack check after merge: role packs link to shared packs
   instead of restating.
5. Arabic that reads as translated. Flagged for native review before
   client use.

## Gates for every pack

1. `node tools/validate-pack.mjs skills/<pack-id>` and
   `node tools/check-lines.mjs` pass on the lead's machine.
2. The lead reads `SKILL.md`, two playbooks, one example and the
   sources, and samples the rest.
3. An independent reviewer (fresh session) checks facts against sources
   and coverage against the brief. Its notes stay out of the
   repository.
4. A fresh agent holding only the pack takes the evals; a grader scores
   them. Pass: no zero, mean at least 2.5.
5. Fixes go back to the sub-session that built the pack.
6. Merge into `claude/zen-fermi-i987q2`; update the table below and
   `HANDOVER.md` in the same commit.

## Units

Status values: queued, running, reported, in review, fixing, accepted,
merged.

Role packs:

- `seo-specialist`: merged (reviewed at 7d6569c, aligned at ed9ba76)
- `managing-director`: merged (reviewed at 10954f8, aligned at 08d0ca2)
- `account-manager`: merged (reviewed at f5ac1aa, aligned at 0e7b340)
- `client-onboarding`: merged (reviewed at 1ecebae, aligned at 24904c4)
- `marketing-strategist`: merged (reviewed at 0119c42, aligned at 3b774f2)
- `project-manager`: merged (reviewed at 432dcad, aligned at bcb1dea)
- `operations-manager`: merged (reviewed at 1e0c790, aligned at 8d8d3a0)
- `creative-director`: merged (reviewed at 6bbb149, aligned at 3785ee0)
- `copywriter`: merged (reviewed at b9306af, aligned at e7738bb)
- `graphic-designer`: merged (reviewed at 4142242, aligned at e4c8ab5)
- `social-media-manager`: merged (reviewed at 529f656, aligned at d077c06)
- `performance-lead`: merged (reviewed at 35344a1, aligned at a4c08fd)
- `ppc-specialist`: merged (reviewed at 8f7c150, aligned at f08e147)
- `cro-specialist`: merged (reviewed at 3a9f1b5, aligned at fd2f4f2)
- `crm-email-specialist`: merged (reviewed at 17a9718, aligned at 4220f65)
- `web-developer`: merged (reviewed at c0cd2fc, aligned at d85fb53)
- `marketing-analyst`: merged (reviewed at 49634cb, aligned at 2119762)

Shared packs:

- `uae-market`: merged (reviewed at d183ee1, aligned at ab8a556)
- `compliance`: merged (reviewed at a64a558, aligned at 92f125a)
- `measurement`: merged (reviewed at dc1553f, aligned at ab1e777)
- `platform-specs`: merged (reviewed at dcd5e42, aligned at 248df68)
- `ecommerce`: merged (reviewed at ca537b5, aligned at b6981be)
- `video-production`: merged (reviewed at f236bb6, aligned at 0074584)
- `industry-playbooks`: merged (reviewed at 8139f07, rewritten to the
  depth standard, reviewed again at d111447, fixed at 48fdd41)
- `ai-search`: merged (reviewed at 8b484b3, aligned at 575ae18)

All 25 packs are merged and aligned to `docs/standards/hand-offs.md`.
"aligned at" is the commit of the pack's alignment pass.

## After the packs are merged

- Cross-pack check (done once, re-run on the finished tree): law and
  permits, numbers and definitions, hand-offs and release rules. Its
  rulings are in `docs/standards/hand-offs.md` and `LEDGER.md` 3m.
- The checkers enforce the template frame, the release wording and the
  catalogue (`tools/validate-pack.mjs`, `tools/check-org.mjs`).

## The stages that follow (one plan each, written when it starts)

**Plan 2: agents and workflow.** Seventeen agent definitions from one
shared protocol plus each pack's role section; a zod schema per
artifact; the lifecycle state machine; the release-level policy; a
checker that proves the org data, schemas and agent files agree.

**Plan 3: runtime and link.** A walking skeleton first: one fixture
client from intake to a signed-off strategy, two agents, real model
calls, tasks and sign-offs stored, every step audited. Then one slice
per connection, each behind a provider interface with a demo provider.
Then the MubinFlow module files.

**Plan 4: proof.** Evals for every agent on the runtime, the full
lifecycle on the four fixture clients, a cost per client, and the
refresh schedule for ageing packs.
