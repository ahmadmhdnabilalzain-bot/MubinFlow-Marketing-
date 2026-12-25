# Pool plan (LEDGER 4ur, 4uo "finish the pool first")

Lead's plan; each stage is a unit with its own brief. Stages run in
order where one feeds the next; at most 6 workers at once (4up).

1. Measure (W-PAUDIT, running): the audit as a command, 8 checks
   (coverage, duplication, scoping, contradictions, call paths,
   staleness, owner rules reached, door size). Its item lists are the
   fix list.
2. Cache (W-CACHE, running): caching on every call path; per-service
   rules only with a blind A/B.
3. Fix, split by file sets so units never overlap:
   - FIX-MAP: `org/knowledge-map.json` service lists and segments;
     social-campaigns becomes paid ads only, scheduling moves to
     social-content (4un, 4uo); craft scoped to the service it serves.
   - FIX-CONTRA: real contradictions, decided by R0 of
     the pool-fix rulings (git history), fixed in the packs.
   - FIX-DOOR: every call path through the door with a service and a
     pool record (check 5); retrieval by need for craft, taste,
     studies.
   - FIX-REACH: every agent-governing owner rule reaches a seat
     (check 7).
4. Gate: the full audit in `npm run check`; a fault planted in each
   check fails it.
5. Prove use: a pool exam per service (website, logo, social content,
   social ads, SEO and GEO, UGC) on Sonnet seats, marked at 90 (4uc);
   each answer shows the pool record and the passages used. Fix and
   re-sit until each passes.
6. Cost: per-order token and cost figures, cold and warm, for the
   owner. No API key or batch route before go-live (4us); the batch
   route is priced for go-live only.
7. Clean injection (4uv): `node tools/pool.mjs ingest <file>
   --service <s|common> --segment <g>` places, copies, audits the
   change per service and refuses any new finding; the check fails on
   a pool source added or changed outside ingest. Built before stage 8.
8. Gaps (4uv, 4sq): the 26 open rows of `org/workflow-gaps.json`
   (80 proven) are closed in units; any knowledge a gap adds goes in
   through stage 7.
