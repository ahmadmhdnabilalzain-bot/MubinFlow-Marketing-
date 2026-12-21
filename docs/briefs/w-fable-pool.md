ROLE: WORKER

# W-FABLE-POOL: finish the knowledge pool, then report each section

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
You run on Fable by the owner's ruling ("let Fable finish the pool
thing", LEDGER 4vw, no spending cap). You may change pool content,
pool tools and the door, and you prove every change live.

## The owner's definition of done (LEDGER 4ut, quoted)

"The knowledge is split correctly, stuff that are needed in multiple,
like the common knowledge that is needed in every service is
duplicated, and every service is then in terms of the pool audited
fully for no conflicts and in the best way possible, and then we get
it merged and green ... It should be accessible by agents in a
optimized way so that they don't keep on burning so much tokens. So
the prompt caching is really important and it has to be done
perfectly." And 4vn: "it should be split by service so the agent
doesnt need to read social media related knowledge when the service
request from the client is website." And 4vc: the judge and reviewer
carry exactly the maker's knowledge.

## Where it stands

- Pool: `node tools/build-pool.mjs`, `org/knowledge-map.json`,
  `pool/<service>/`, audit `node tools/pool.mjs audit --full`, clean
  ingest `node tools/pool.mjs ingest-check` (4uv).
- Door: `tools/lib/model-door.mjs` packs the service pool into the
  system text before a cache boundary.
- The split door (each service only its own pool plus the common
  part) lost its A/B: docs/verification/w-door-split.txt. It won 3 of
  6 against the needed 4; its losses were rules it did not carry
  (social: bilingual hooks, the 4ul story-sharing rule; SEO and UGC
  too). It saves about 16 per cent of prefix. `org/ledger-scope.json`
  has "active": false. Tools: `tools/door-split.mjs`,
  `tools/door-ab.mjs` (run, --split, --only, --budget).

## Your work, in order

1. Find why the split lost: for each lost brief, which rule or fact
   the split prefix lacked. Fix the split (map, rule cards, common
   part), never by re-adding other services' knowledge wholesale.
2. Re-run the A/B on all six briefs. Done when the split wins or ties
   at least 4 of 6 and has no gate fault the full door lacks. Then
   `node tools/door-split.mjs switch` and rebuild the pool.
3. Audit per service at zero findings, every finding fixed (4ut).
4. Caching: for every call path (maker, reviewer, judge, chat), warm
   calls read at least 90 per cent of input tokens from the cache,
   measured live and filed; a test fails on any break of the stable
   part (4ut). Maker, reviewer and judge of one piece carry the same
   prefix hash (4vc); a test fails otherwise.
5. Section report (4vo), one generated page per service,
   `node tools/pool.mjs report <service>` writing
   docs/pool-report/<service>.md, with: what was upgraded tonight
   (from git), what it includes (segments, sources), the common
   knowledge duplicated into it, how the agent uses it (door, rule
   cards, retrieval), what cannot be used today and why, and the
   context size (characters, tokens, cached share). A test keeps the
   pages in step with the pool.
6. Upgrade plan for the knowledge (4vn): how agents should meet
   references (pictures to a vision model, written studies per
   reference like the video reports, or a mix), with cost per call
   and effect on quality, ranked, each a unit that a Sonnet worker can
   build. Put weaknesses in `lab/private/fable-pool-plan.md`
   (git-ignored, public repository); the pushed report says only what
   is true and neutral.

## Rules quoted for you

UAE only (4fq). British spelling. No claim of compliance. No client
names or figures in pushed files. No Anthropic API key (4us): model
calls go through the session door as the tools already do. Lines at
most 80 characters; files under about 300 lines. Nothing is done on
unit tests alone (4kg): file each live run in docs/verification/
w-fable-pool.txt.

Merge origin/claude/magical-wright-yhgtbn first and before you push.
Branch `claude/w-fable-pool`; push there only; no pull request; no
sub-sessions. Time limit 5 hours. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: per step the
result and its proof, the A/B table, cache figures per call path,
the spend, and the plan's top ten units.
