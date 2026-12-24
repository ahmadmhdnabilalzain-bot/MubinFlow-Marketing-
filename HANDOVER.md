# Handover

> THE MOVE IS DONE (23 Dec 20:35Z). Lead: session_013JoX2gufpA9B8Vif9hnGGA
> on branch `claude/adoring-rubin-ijyjx6`, which holds all of the former
> branch `claude/dazzling-meitner-68qe52`. Study lanes now follow
> `docs/briefs/w-study-close.md` (r1 to r23).
> Connections: GitHub, RunPod, the store, the Gemini relay, ElevenLabs
> answer. Render has no key here. Zernio's key is not in this account.
> `rest.runpod.io` answers 502: use `api.runpod.io` (our tool does).
> STUDY: ALL 53 ACCEPTED (23 Dec 23:46Z; Umami Land last, from films).
> Final version of each: `docs/briefs/attachments/study-sources.txt`,
> and `claude/w-study-close-r17` for landonorris and umami-land.
> NOW: THE FULL AUDIT, LINE BY LINE (5bg, his order 24 Dec: "i want a
> full audit line by line for the pool"). Never say the pool is audited
> until `node tools/line-audit.mjs status` exits 0. Brief
> docs/briefs/w-line-audit.md; 57 units in
> docs/briefs/attachments/line-audit/; one session each, titled "MF line
> audit: unit N", branch `claude/w-line-N`. Per unit: read its diff,
> re-read some "0 faults" files yourself (a miss sends the reader back),
> join, `check N`, then the next unit.
> JOINED: 9, 10 (both readers on a second pass). SENT BACK: 6, 7.
> RUNNING: 1 to 5 (sessions titled "MF second read: films / design /
> service / platforms / exams"), 8, 11, 12. PENDING, need one message
> when a place is free: 20, 23, 36. NEXT: 14, 24, 35, 38, 39, 40, 31, 32,
> 26, 28; 13, 17, 34, 21, 22 once the first readers of account, colour,
> ops and director are done; 44 to 48 after the website reader; 49, 50
> last; 51 to 57 exams.
> FOUND: study answers invented by the viewing model without the piece
> (tokens in about 212); unit 7 traces them and builds the guard.
> rules-in-force.md prints replaced rules: unit 9's session mends it.
> Website reader (w-second-read.md point 7) writes the one full website
> guide from every ask he ever made; show him the full list then.
> About 25 sessions can run at once: a start beyond that stays PENDING.
> Ids by list_sessions with children. Archive finished ones first.
> POOL AUDIT, first reading (5az). Settled answers: `org/settled/`
> (README = rulings, above all; RULINGS.md = 306 answers short). All
> lanes joined but generation; account, colour, ops, director still
> push small mends: join their last push.
> w-join-mends: a batch road that records changed pack files (one by one
> takes a day: do NOT run `npm run gen:text` before it lands; use
> tools/lead/regen.sh), then the failing tests of pull request 69.
> CODE RUNNING: w-settled-code, w-site-rules (5bb), w-every-no (5bc, 5bd),
> w-language-asked (5bf), w-logo-symbol (5be; no spend before the lead
> has seen its test plan), w-film-method, w-bar-join.
> FINISHED, NOT JOINED: w-pack-scripts, w-frame-rate, w-title-kit,
> w-maker-guides (read Happy Wan against the maker's page first).
> NEVER file a new entry `lead` when it binds client work.
> Told him: generated music needs ElevenLabs Scale (299 dollars a month)
> before any client piece carries it, not now.
> NEXT: those joins, pull request 69 to green, merge; then mubinflow.ae
> through the flow.
> WAITS FOR HIM: one shot-by-shot audit of ATELIER (2 dollars at most);
> nothing paid before a yes. Sizes are settled: 1080p and 720p, no 4K
> (5ay; the block in code is unit w-film-sizes).
> Visited (36): Lando Norris, Messenger, Siena film (r3), Autopilot
> (r12), Everswap, Oryzo (r10), Igloo, KPR (r9), Good Meat, Kombu (r18),
> Sea Shepherd (r22), Penderecki's Garden, Benno's Light (r19), Hubtown,
> BBF, Casa Momo (r2), Kriss, Terminal Industries (r11), Vibrant
> Wellness, M2 Clinic (r13), Forge, Rivian (r1), Seed, Anima (r14),
> Floema, RSPCA (r21), Star Atlas, Tracing Art (r4), ESA eclipse,
> ARTIS, Monet (r20), Lightship, Pebble (r5), both Cartier (r7),
> Explore Primland (r24).
> From films only (7): Navigate (r12), Google Cloud healthcare (r14),
> Springs, Rouge Dior, Dioriviera, Gucci Dive, Moncler Mondogenius
> (r23, closed; Rouge Dior
> stands in for the Dior perfume project and Mondogenius for Grenoble,
> neither of which was found). Each on its lane's
> branch `claude/w-study-close-rN`, joined with the study.
> Pull request 68 is merged (918e661a9).

## START HERE

Updated: 2026-12-24T01:45Z (lead)

The owner must never repeat himself (4zr). Everything he said and decided
is in this repository. Read, in this order, before the first word to him:
1. CLAUDE.md (your role: lead), then this file.
2. docs/handover/2026-12-23-decisions.md: what he said and decided, how
   he wants to be told things, what waits for him.
3. docs/handover/2026-12-23-study.md: the 53 websites one by one, how a
   site passes, how to carry on. THIS IS THE WORK NOW.
4. docs/handover/2026-12-23-code.md: unfinished code units, packed work,
   the pull request, order of joining.
5. docs/briefs/lead-notes.md: commands and lessons, by hour.
6. LEDGER.md from 5aa on; the chat word for word in
   docs/history/chat-2026-12-23.md (then chat-lead2-*); older state in
   docs/history/handover-archive.md.

## First hour of the new lead

1. Work on branch `claude/dazzling-meitner-68qe52`, or the branch your
   session names: then merge this one into it first. `pnpm install`.
2. Ask the owner once for the private file he was given (plan, open
   weaknesses, review scenarios, word list of the chat record), if he
   has not attached it. It never goes into the repository.
3. Check the connections with one small request each: GitHub (push),
   RunPod, the Gemini relay, fal, Render, Zernio. Keys do NOT move with
   the account. Name to the owner, in one message, those that are
   missing, and use the secure form (`request_credential`), never chat.
   Without RunPod there are no visits and no stored recordings.
4. `git fetch origin`; unpack the three bundles (code file) into
   branches and push them, so that nothing lives in a bundle only.
5. Make your own two hourly tasks for the 30-minute refresh (4uw, 4zr):
   this file, lead-notes.md, the chat record. The old ones are deleted.
6. Subscribe to pull request 67. Your first code push runs the whole
   online check; bring it to green by root causes, then merge (4bb).
7. Start the study lanes again (study file, "How to carry on"), about 19
   sessions at once, all on Sonnet, and look at each every 15 to 20
   minutes. Tell him each time a site has truly passed.

## The state in ten lines

- THE ORDER (5ag): the study of his 53 websites first. No social work, no
  new design; only mends already begun go on beside it.
- Confirmed by the lead: 43 of 53 (named at the top). The owner dropped Into
  the Storm (5ao). Most sites owe one return visit, some owe sheets.
- After it, his four steps (5am): study done and proved useful to agents;
  the conflicts report; weaker lines replaced; mubinflow.ae upgraded.
- Two mends are finished but not reviewed (launch, ads); frame rate and
  no-drawn-objects are pushed and not ready; the wiring of the study is
  pushed and waits for the study.
- The audit's reading is finished; it closes when no serious fault is
  open and all checks are green. mubinflow.ae is NOT finished.
- Tools suite here at the move: stopped part way, 3725 passed and
  10 failed, all captions tests that need pysubs2 (green online).
- "Is the app built fully?" Not yet: only when his own site has gone from
  pick to finished with nobody stepping in, all checks pass and the open
  list is closed.

How he sells, which every text must carry (4zd to 4zg): MubinFlow sells
complete systems, one per business sector, ready made, never modules;
like Odoo or Zoho in standing. Insurance Brokers is sold to the owner or
manager of a UAE insurance brokerage, whose work is spread today over a
quotation system, a CRM, an ERP, payroll "and many more", with many
staff, and whose clients have no app. Ours is one system with different
access; the brokerage's clients get their own app (individuals with
their family, companies with their fleet). Never say it is on an app
store until he says so. Marketing is not sold that way: one marketing
manager with our app in place of a full team.

## Joining branches

- Merge helpers are in tools/lead/ (README there): join.sh, finish.sh,
  regen.sh. A dirty tree stops a join without a word: commit first. On
  conflict ours is taken for generated files; org/pool-ingests.json,
  spend/*.jsonl and org/client-arabic/held*.json are joined by keeping
  both sides; then everything is generated again.
- Regenerate after any merge or LEDGER change:
  `npm run -s gen && npm run -s gen:web-blocks &&
  node tools/build-pool.mjs && node tools/pool.mjs ingest-generated`,
  then `git checkout -- spend lab/door-ab/gated.json`, re-wrap
  org/pool-ingests.json with jsonOf from tools/lib/pool-ingest-check.mjs,
  and run `node tools/pool.mjs ingest-check`, `node tools/check-lines.mjs`
  and `node --test tools/ledger-map.test.mjs tools/ledger-scope.test.mjs`.
- A ledger entry needs: org/ledger-scope.json scope, a map entry in
  org/ledger-map/4vi-launch-terms.json ({id, class, grade, evidence,
  why}) and, when partial, a debt entry in org/ledger-debt.json.
- Next ledger number: 5ap. A push of notes alone carries [skip ci].

## Services and keys (they do not move with the account)

- Render: staging web service srv-dckg603l550s739hvk20
  (mubinflow-marketing-staging, Standard plan, deploys the former
  integration branch; health /marketing/health, sign-in
  /marketing/sign-in) and
  Postgres dpg-dckg556q1p3s738v3fj0-a (basic_256mb). Env vars on the
  service: SUPABASE_URL, SUPABASE_ANON_KEY, NODE_OPTIONS
  --max-old-space-size=768. The new account's session needs Render
  connected to read or deploy.
- Supabase project "mubinflow-marketing": sign-in only; the owner set
  the staging URL in its URL configuration (4xv).
- Keys are injected by the environment of the former account for:
  api.render.com, api.runpod.io, rest.runpod.io, api.zernio.com (reads
  only, 4xc), queue.fal.run, mf-gemini-relay.mubinflow.workers.dev.
- RunPod volumes: mf-site-study (140 GB, our recordings),
  mubinflow-gpu-studio and jewelry-agent (never touch).
- No Anthropic API until go-live (4us).

## Owner rulings of 21 December (detail in LEDGER.md)

- 4xe/4xl: the owner judges their own site; the regular creative
  director flow runs, only the judge is off.
- 4xm: builds outside social are instant, with a progress bar.
- 4xn/4xp: both owner website checklists apply; visuals win, built
  cheaply; UAE only; no compliance claims. 4xq: lead's technical calls
  (contrast 55-60%, self-hosted Inter and IBM Plex Sans Arabic, 44 px
  targets, no preloader, audits private).
- 4xr/4xs: every concept carries the whole signed brief, for every
  client and service; priority sets emphasis, never scope.
- 4xt: a concept reads as the client's real sector at first glance;
  study the sector's leaders first; fresh-eyes check.
- 4xu: on the owner's site, written concepts first; no pictures until
  the owner picks.
- 4xv: Supabase URL set by the owner.
- 4xx: no spend cap stops a run; repair the faulty field and resume
  the failed part; no blind reruns.
- Click depth: every core page within 2 clicks (the stricter owner
  list; docs/standards/seo-geo-bans.md item 12).

## Reporting to the owner

Short plain text: what changed, what it means, what is next, and any
decision that is theirs. The owner is not technical: make technical
calls and report outcomes. Ask once, with a recommendation, only for
what changes the public face, spends money, contacts people or
deletes live data.
