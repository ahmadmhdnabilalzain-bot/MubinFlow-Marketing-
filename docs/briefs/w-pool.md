ROLE: WORKER

# W-POOL: one knowledge pool every agent can reach

Branch: claude/w-pool. Report to the lead session with send_message
(session_01CnH9worjd2ZkRvrkfhLwFb). Time limit: 4 hours of work, then
report what is done and what is open. Spend: USD 0 (no paid model
calls; a live run uses the fake model command or the seat's own
estimate path only).

## Why (owner, 20 December 2026)

The owner: "combine all the knowledge we have for everything and kept
it somewhere that its accesable by all agents. like a knowledge pool".
Today each agent loads only its own packs (the creative director 22 of
62), most of the 58 standards reach no agent, and makers never see the
bar their work is judged by. Work is made that is sure to be refused.
Earlier owner rule: everyone involved in a piece of work has the same
guidelines and the same brief.

## Decisions made (do not reopen)

1. Two layers.
   - RULES layer: every ban list, standard and owner rule that governs
     output. It is inlined whole on every call that makes or judges
     that kind of work (never sliced, 4su wholeSet). The rules register
     (W-R, org/rules-register.json) is the list of what is a rule; use
     it once it lands, until then read the door's modules.
   - KNOWLEDGE layer: everything else (62 packs under skills/, 58 files
     under docs/standards, taste library, examples, playbooks). It is
     too big to inline (skills/ is 62 MB), so it is a pool every agent
     can search and read, by any agent, for any task.
2. Selection is by KIND OF WORK, not by role. A logo job gives the
   logo designer, the creative director, the film editor, the copywriter
   and the quality reviewer the SAME rules set and the SAME pool
   starting slice. Kinds: logo, card, business kit, website, app,
   social, campaign, video, picture, copy, SEO/GEO, report. Map each
   kind to its rules and its starting knowledge in one file:
   org/knowledge-pool.json.
3. No copy of the content. The pool is an index over the files where
   they live (path, kind tags, role tags, title, a short summary taken
   from the file's own first lines, sha). Content is read from the real
   file, so the pool can never drift from the packs.
4. Access: one command and one library function every seat can call:
   `node tools/pool.mjs search <words> [--kind k]` and
   `node tools/pool.mjs read <path>`; tools/lib/knowledge-pool.mjs
   exports search() and read(). The door tells every seat the pool
   exists and how to call it, in the shared rules prefix (keep that
   prefix byte-identical across roles so it stays cacheable).
5. Nothing is removed from any agent's packs; this adds reach.

## Done when

- tools/build-pool.mjs generates org/knowledge-pool.json (the index)
  from every file under skills/ and docs/standards/ and the taste
  library; `--check` fails when the index is stale. Wire the check
  into `npm run check`.
- The door packs the rules layer by kind of work: a seat given a job
  of kind K carries every rule mapped to K, whatever its role.
- tools/knowledge-pool.test.mjs, with planted faults:
  - a file added under skills/ and missing from the index fails;
  - a logo job gives five different roles the identical rules set;
  - a rule mapped to a kind and removed from a seat's call fails;
  - search finds a planted term in a pack the role does not own.
- A live scenario run the same day (4kg): build the door for a logo
  job for the logo designer and the creative director, show the two
  rules sets are identical, run a pool search from a seat command,
  and file the output in docs/verification/w-pool.txt with the door
  sizes before and after.

## Files

In scope: tools/build-pool.mjs, tools/pool.mjs,
tools/lib/knowledge-pool.mjs, tools/knowledge-pool.test.mjs,
org/knowledge-pool.json, the door's packing in tools/lib/model-door.mjs
and org/model-door.json (coordinate: W-K5 is adding modules there; merge
keen first and keep every module), package.json scripts,
docs/verification/w-pool.txt, a short section in HANDOVER is the
lead's, not yours.

Out of scope: pack contents, agents/*/agent.md pack lists (W-K5), the
rules register (W-R), any visual making (4tr pause).

## Checks to run

node tools/check-lines.mjs; node --test tools/model-door.test.mjs
tools/knowledge-pool.test.mjs tools/ledger-map.test.mjs; npm run
gen:agents -- --check; the full `node --test tools/*.test.mjs` before
and after, with the failure count each time.

## Constraints

Lines at most 80 characters, files under about 300 lines, functions
under about 30. British spelling. Public repo: no client names,
figures or secrets. UAE only.

## Addendum (owner, LEDGER 4tu): the pool is a map, not a pile

The owner: "that pool has to be splitted into segments depending the
sections it cover. it should feel like an organized map where any
agent can access what is needed only instead of reading the whole
pool".

- Shape: sections, then segments, at most three levels, e.g.
  design > logo > {bans, craft, taste, studies, references,
  review-bar}; website > {seo-geo, build, taste, ...}; copy >
  {voice, arabic, product-names, ...}; market > uae; money; process.
  Sources are everything: packs, standards, ban lists, the taste
  library, studies, references, guidelines.
- Every segment has a short entry (what it holds, when to open it,
  its size) in the map file `org/knowledge-map.json`, generated with
  the index. Every file sits in exactly one segment.
- Access: `node tools/pool.mjs map` prints the sections; `map <path>`
  prints one level down; `open <segment>` lists its files with their
  summaries; `read <file>` reads one. A seat's call carries only the
  top of the map plus the rules segments for its kind of work (whole,
  as decided); it opens anything else on demand. Nothing loads the
  whole pool.
- Tests with planted faults: an orphan file (in no segment) fails; a
  file in two segments fails; an empty segment fails; a segment with
  no entry fails; a seat's door that inlines a segment outside its
  kind's rules fails; the map's top level stays under a set size.
- The live run shows a logo seat navigating map > design > logo >
  bans and reading one file, with the door size compared to loading
  the packs whole.

## Addendum 2 (owner, LEDGER 4tv): the pool is the one home

- From now on every new piece of knowledge (rule, ban list, standard,
  study, reference, taste item, guideline) lands in a pool segment in
  the same change. Build a check, wired into `npm run check`, that
  fails when a knowledge file is added anywhere that the map does not
  cover, with a planted fault. Name in the report which directories
  count as knowledge and why.
- Build an audit aid for the lead: `node tools/pool.mjs audit` lists
  candidate conflicts (the same topic with differing numbers, a "never"
  in one segment against an "always" or allowance in another),
  duplicates (near-identical rules in two places) and stale copies
  (a rule restated with an older wording than its source). Output is
  candidates with file and line; the lead decides each.

## Addendum 3 (owner, LEDGER 4tw): split by our services

This replaces any section list sent earlier. The top level is the
services of LEDGER 4rw, plus one shared section:

1. website
2. logo-and-identity (logo, business cards, email signatures, stamps)
3. social-content (social media content creation)
4. seo-geo (SEO, GEO and related services)
5. social-campaigns (scheduling and campaign management)
6. ugc-photo-video (UGC, photography, videography; later launch,
   held: its segment exists and is marked held)
7. shared (used by more than one service: UAE market and Arabic,
   compliance, client journey and operations, quality and judging,
   design foundations, owner rulings that apply to all)

Every service section has the same segments, in this order: rules
and bans; craft; taste; studies and references; review bar; order
steps. A file used by one service lives in that service; a file used
by more than one lives once in shared, and each service entry lists
the shared segments it uses as links. Tests: every service has all
six segments (an empty one says why); a link to a missing shared
segment fails; a file in two places fails; a service seat's door
carries its service's rules and bans plus the shared rules, whole.

## Addendum 4 (owner, LEDGER 4tx): duplicate, no shared section

The owner: "if the same thing applies on multiples services then you
duplicate it". Drop the shared section. Each service section is
complete on its own; anything that applies to several services is
copied into each of them.

- One source, many copies: each item keeps one source file where it
  lives today. `tools/build-pool.mjs` writes the copies into each
  service it applies to (under `pool/<service>/<segment>/`), with a
  first line naming the source and its sha. Copies are generated,
  never hand-edited.
- Tests with planted faults: a copy that differs from its source
  fails; a source missing from a service it is mapped to fails; a
  hand edit to a copy fails; `--check` fails on any stale copy and
  runs in `npm run check`.
- The which-services mapping for each source lives in
  `org/knowledge-map.json`. Report the per-service counts and the
  total size of the copies.
- Line rule: copies keep their source's lines, so they pass
  check-lines as the source does; if a generated header line would
  pass 80 characters, wrap it.

## Addendum 5 (owner, LEDGER 4tz): the pool before every action

"so every agent has to refer to the pool prior doing any action". Not
only generation: every seat call of every agent (chat reply,
read-back, triage, approval, plan, report, client message) opens the
pool first.

- The model door requires a `service` on every seat call (from the
  order or the chat, 4rk); a call touching several services lists
  each. The door adds those services' pool segments (rules whole,
  plus the map entry so the seat can open more) and writes a pool
  record (services, segments, shas) on the usage line.
- A seat call with no service, or with no pool record, is refused
  before it runs. A scan test fails on any model call that bypasses
  the door. Find every seat call site and list it in the report.
- Planted tests: a support reply without a service is refused; a
  read-back carries the website segments; a two-service call carries
  both; a call path outside the door is found by the scan.
