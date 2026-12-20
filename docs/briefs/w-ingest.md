ROLE: WORKER

# W-INGEST: new knowledge enters the pool cleanly (LEDGER 4uv)

## Goal

Owner (4uv): "when we inject anything after having the pool perfected,
it has to be injected in the right way so that we don't keep on
auditing with the new errors. So we inject things cleanly from now on."

## Done when

1. `node tools/pool.mjs ingest <file> --service <id|common> --segment
   <rules|craft|taste|studies|review-bar|order-steps> [--dry-run]`:
   - places the file where the map's sources say that service and
     segment live (or adds the source row the map needs; `common` means
     every service that needs it, per 4tx);
   - rebuilds the pool for the touched services only;
   - runs the per-service audit (`tools/lib/pool-audit-full.mjs`) on
     the change and compares with the audit before the change; refuses
     and rolls back when any check's count rises for any service, and
     prints the new findings;
   - checks the cache stays stable for services not touched (their
     prefix bytes unchanged, `tools/lib/prompt-cache.mjs`) and reports
     which services' cached prefix changes;
   - `--dry-run` changes nothing and prints what would happen.
2. A record of each ingest in `org/pool-ingests.json` (file, sha,
   service, segment, date, audit counts before and after).
3. A check (wired into `npm run check`): every pool source file is
   either present at the pool's baseline (`org/pool-baseline.json`,
   file and sha, written once by `node tools/pool.mjs baseline` after
   the pool is green; the lead runs it) or has an ingest record with
   its current sha. A file added or changed any other way fails. Until
   the baseline exists the check prints "no baseline" and passes.
4. Tests with planted faults: an ingest that adds a conflict is refused
   and rolled back; a clean ingest passes and records; a file changed
   outside ingest fails the check; `common` lands in every service.
5. Live proof (4kg): a dry run and a real ingest of a small real
   knowledge file (pick one from a pending gap in
   `org/workflow-gaps.json`, or a two-line test note you then remove
   with its record), with the audit counts before and after, filed in
   `docs/verification/w-ingest.txt`.

## Scope

In: `tools/pool.mjs` (new sub-commands), `tools/lib/pool-ingest*.mjs`
(new), `org/pool-ingests.json`, the check script entry in
`package.json`, tests, the verification file.
Out: `org/knowledge-map.json` except rows an ingest adds in the live
proof, `tools/build-pool.mjs`, `tools/lib/pool-map*.mjs` (FIX-MAP owns
them; call their exports, do not edit them), the door, packs.

## Rules you need

Read `docs/briefs/attachments/lean-rules.md` and follow it. Lines at
most 80 characters; files under about 300 lines; functions under about
30; public repository; UAE only (4fq).

## Branch and report

Branch `claude/w-ingest` from the lead commit named in your prompt;
push only there; no pull request. Time limit 90 minutes. Report:
commit id, the commands, the live proof counts, test totals.
