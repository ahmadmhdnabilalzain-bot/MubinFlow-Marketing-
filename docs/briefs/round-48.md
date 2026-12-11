ROLE: WORKER

# Round 48

Base for every unit: `claude/r48-base` (round 45 and 47 units
merged: `packages/arabic-check`, `packages/reader-panel`,
`packages/stranger-test`, `docs/standards/automated-review.md`).
Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
send_message: what changed, checks run with their results, anything
left open. The rules of `docs/briefs/round-47.md` (top section)
apply to every unit here. Read `LEDGER.md` 4er and 4es.

## GATE1. The automated checks guard the release

Files: new `packages/marketing/src/marketing/services/gate-*.ts`
and their tests; `queue-release.ts` only where it calls the gate;
`packages/marketing/package.json` for the workspace dependencies.
Not `orchestrator*.ts`, `worker*.ts`, `ports/runner.ts`,
`ports/store.ts` (another unit changed them).
Read `automated-review.md`, then find where a finished piece is
released to the client's approval (`queue-release.ts` and what it
calls). Add a gate that runs before release, chosen by the piece's
kind:
- any Arabic text: `reader-panel` (`readPanel`), and for a rendered
  piece (image, page, logo) `arabic-check` too;
- a logo: `stranger-test`;
- `refused-risky` or `refused`: the piece is not released; the
  writer gets the findings once more where the panel allows a
  rewrite, else the piece is left out and the client is told why
  in plain words ("checked by automated readers").
The gate takes its model session through the existing port; with
no session configured it answers `held: no model` and the piece
waits (no key until the build is done, 4eg). Record each gate
result on the piece. Tests with recorded sessions: Arabic passes;
risky refused; logo fails the stranger test; no model held. 120
minutes. Branch `claude/r48-gate1`.

## QC1. The queue's own cost per run

Files: `packages/queue/**` only.
A load test (`packages/worker-service/tests/load-30.test.ts`) shows
the queue spends about 20 database queries per agent run on claim,
budget and limits. Cut them without changing behaviour: read once
what is read several times in one claim, combine budget and limit
checks into fewer statements, keep every existing test passing and
add tests for any changed path. Report queries per run before and
after with the harness's counter (run it at speed 400, 4 slots).
Never let a unit run twice. 120 minutes. Branch `claude/r48-qc1`.

## REG1. Regulatory holds without a person

Files: `skills/compliance/**`, `skills/uae-media-buying/**`,
`skills/crm-email-specialist/**`, `skills/community-manager/**`,
`docs/standards/automated-review.md` (one short section).
Where these packs say "stop and ask a person" for a permit, a
complaint to a regulator, a legal letter or a matter of law, write
the automated rule: the system does not proceed with the act that
needs the permit or the legal answer; it leaves the claim or post
out, tells the client in plain words what is needed from them (the
client's own permit number or written approval, their lawyer's
answer), and resumes only when the client supplies it in writing.
The client is the only person in the loop. 60 minutes. Branch
`claude/r48-reg1`.

## PDF1. Print files for a logo

Files: `packages/brand-kit/**` only.
The brand kit makes screen files but no print files. Add vector
print PDFs for each lockup and colour version: CMYK colours given
in the identity (a field per colour; if absent, a stated
conversion from sRGB that the file names as converted), spot colour
names where the identity gives them, trim at the artwork's clear
space, embedded outlines (no live fonts), one page per version,
plus a one-colour black and a reversed white. Use a library under
the allowed licences (for example `pdf-lib`, MIT). Do not claim
PDF/X conformance: no output intent profile is embedded; say so in
the README. Tests read the PDFs back (page size, colour operators,
no font objects). 90 minutes. Branch `claude/r48-pdf1`.

## E2E1. The whole agency on one invented client

Files: new `packages/e2e-agency/**` only (depend on any workspace
package; edit none).
The parts have been tested one by one; they have never worked
together. Build one end-to-end test, run by `vitest`, that drives
one invented UAE client (made up here: name, sector, English and
Arabic, a website on 127.0.0.1) through the real code path as far
as the code reaches today: intake, onboarding, strategy, the
content calendar, one generated post with Arabic, post-production,
the client's approval, publishing to a stand-in platform, and the
first report. Use the pilot driver (`packages/pilot`) or the
host's own services, not new shortcuts. Model calls come from
recorded answers you write (a fixture set per agent step); media
generation from the existing stand-ins. Every place the chain
breaks, is stubbed or needs a part not yet wired is a finding with
the file and the reason: write them to `FINDINGS.md` in the
package, ranked by how far they stop a real client. The test
passes when the chain runs to its furthest reachable step and the
findings file is complete; do not fix other packages. 120 minutes.
Branch `claude/r48-e2e1`.

## RES1. Re-score the proof sites, machine checks only

Files: `packages/proof-*/PROOF.md` and new
`packages/proof-*/checks/**` only.
Run `packages/arabic-check` (fetch its data first: `pnpm --filter
./packages/arabic-check data`) on every Arabic page of the five
proof sites, served locally as each README says, and
`packages/site-judge` as before. Record the results in each
`PROOF.md` under the website standard: line 9 can now cite the
machine Arabic check; the reader panel half stays "not run (no
model key)", so line 9 stays below 3 and says why. Fix nothing in
the sites; list each Arabic finding with its page. Re-score the
other lines only where a measure changed. 90 minutes. Branch
`claude/r48-res1`.
