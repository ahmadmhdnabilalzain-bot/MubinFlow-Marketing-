# Handover

> STOP NOTICE (23 Dec 05:00Z): the owner moved accounts again. The lead
> is session_01MHFn2pK7NxxM1fZCnigm9g, on the integration branch
> `claude/dazzling-meitner-68qe52`. The former lead
> (session_01VEtrwk...) and its workers stop: run no paid step and push
> nothing more; what they pushed by 00:08Z is taken over.

## 23 December, 06:38Z (read this before the rest)

The owner asked for a line by line audit of the whole repository, the
fixes, and the running work carried on, with as many sessions as
possible. State:
- Audit, first round: all 22 parts reported, about 317 errors mended (10
  critical, 87 high). Host and one last commit of tools-core-b are still
  to be joined. Unread: most of the visual packages, site tools, some
  other tools, most old tests. Reports are the last message of each
  session, never a pushed file (public repository).
- Audit, second round: brief docs/briefs/w-audit-round2.md, open items in
  each session's first message. Running, each on `claude/w-round2-<unit>`:
  rules, reach, web, service, core, make, site-a, site-b, visuals-a,
  visuals-b, brand, sites, media, connect-b, infra, ledger (rules due 23
  and 24 December). Still to start: engine, social tests. Also running:
  the full suite (claude/w-cont-suite).
- Joining: scratchpad/join, merge, tools/lead/regen.sh, tests, one push.
- Pool (4zt, 4zx): w-guides-bind runs on the lead's machine. The social
  side is proven live (lab/w-guides-bind). It now adds the website: every
  step recorded on our two orders must open the guides of its own work,
  with a replay as the test.
- Website: seven pages in both languages are built; NOT ready. Before 22
  December, 20:41Z, no step could open its own guide, so words and design
  are judged again with the guides and what fails is made again (4zx);
  the concept he approved stays. A last round runs on the lead's machine
  (claude/w-cont-site): own screens for the home page, larger Marketing
  screens, whole phones, Arabic screens, founder and company facts. The
  old site is live; nothing is deployed before he approves.
- Founder and founding date are ANSWERED (4zw): Ahmad Alzain, founder of
  QuotesDone Technologies; MubinFlow is its product; June 2026 from the
  licence. Nothing else of the licence is filed or published.
- REFUSED by the owner on 23 December (4zs, 4zu): every social piece so
  far (carousel, motion, film); none is reused. The set starts again from
  the ideas after w-guides-bind is joined; he reads the words and script
  before any render.
- The 23 late rules are due on 31 December (4zv).
- Pull request 67 replaces 66. `quick` waits for the site's search facts;
  watch the other three on the newest push.
- This file, the lead's notes and the chat record are refreshed every 30
  minutes by two hourly scheduled tasks (minutes 07 and 37). A new
  session must create its own: they wake the old one.
- Asked at 06:36Z, no answer yet: make this repository private.
- Staging still deploys the former branch.

## START HERE (the lead on any account of the owner)

Updated: 2026-12-23T06:38Z (lead)

The owner may move to another account at any moment and must never have
to repeat himself (4zr). Everything he said and decided is in this
repository. Read, in this order:
1. CLAUDE.md (your role: lead), then this file.
2. docs/briefs/lead-notes.md: commands, open points, ideas, what each
   unit owes, questions already answered (never ask those again).
3. LEDGER.md, newest entries first (latest: 4zr to 4zx).
4. The chat, word for word (addresses, keys and ids removed), newest
   first: docs/history/chat-2026-12-23.md, -12-22, -12-21-evening,
   -12-20-21. Refreshed by `node tools/chat-record.mjs <session
   log.jsonl> docs/history/chat.md --private <words file>`.
5. docs/history/handover-archive.md for older state.

Every 30 minutes while work runs: refresh the chat record, bring this
file up to date in detail, push (4uw, 4zr).

## What the owner wants now, in order

1. His website mubinflow.ae finished; he is told only when the FINISHED
   site is ready to check (4yx). Order mubinflow-ae-site.
2. Three social pieces for MubinFlow - Insurance Brokers (carousel,
   motion graphics, cinematic film), as if he were a client; goal brand
   awareness; English (4yu, 4yy, 4yz). The Marketing set waits for its
   app. Nothing is posted; publishing is set aside.
3. The test mends the app for good: smooth from the first shot, for
   every client, with nobody there (4ye, 4yx). Every stop gets a
   permanent fix with a test.
4. Then: say honestly whether "the app is built fully". Only when their
   own site has gone from pick to finished with nobody stepping in, all
   checks pass and the open list is closed. Not yet true.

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

## Current state (22 December, 22:55Z)

The owner went to sleep at about 20:00Z: "keep going".

People in pictures (his hottest topic, 4zi to 4zm): they must look real,
skin and face above all; cinematic is fine. The written steps are proved
on six scenes (alone, a group, laughter, Emirati dress, the same woman
in other light, a craftsman's hands) on Nano Banana 3, Flux 3.1 and Muse
Image 2: the lead accepted them at full size (lab/w-real-people/) and
the sheets were sent to the owner, who has not answered yet. A film shot
each on Muse Video 2 and Happy Wan also holds. Muse Image 2 leads for
people (first in 6 of 6 unlabelled); Nano Banana 3 for larger finals.

Running now, worktree under /home/user on this session's machine; all
work is on the branch of that name:
| Branch claude/ | State at 22:55Z | Next step for the lead |
|---|---|---|
| w-social-cover (wt-social) | carousel p1: five slides made, photographs | |
| | accepted; seven mends asked (slides 2 and 3 need | |
| | scenes, a hard band at the top) | judge, show owner |
| w-social-film (wt-real) | cinematic p3: eight changes to script and | |
| | frames, then one page for the owner | script to owner |
| w-people-fix (wt-peoplefix) | mends the review of the people work: adults | |
| | only, right person, slides without people | review, join |
| w-buyer-fix (wt-buyer) | a real client's social order stops for want of | |
| | buyer facts; comments misread; eleven findings | review, join |
| w-motion-art (cloud) | film p2: story and sound hold, look refused; | |
| | remade calm, real materials | three key frames |
| w-site-lift (wt-site3) | home, Insurance Brokers and the Marketing | |
| | opening agreed; two Marketing sections left | look at every page |
| w-profile-2 (wt-lang) | the client profile, one for every service | |
| | (4zp, 4zq); last tests and live proof | join |
| w-web-green (wt-debt) | why apps/web browser tests fail; leftovers of | |
| | the last join | join |

Joined: site-inner, chat-record (and tools/lead/, the lead's helpers),
social-buyer, real-people, join-6
(approve-form, no-operator, host-2, comments), pool-use, chat-record.
Order of joining: profile-2, people-fix, buyer-fix, then the pieces.
The owner's product PDF is read in full into
his own client profile (86 facts, on w-profile-2).
Cloud workers must not use the message tool to report: it waits for a
permission nobody gives. They push, and end with their report as text.
The senior review lift for the social order (4yv) covers its two films
as well. w-motion-story is inside w-motion-art; its look was refused.

Website (order mubinflow-ae-site): the whole build passed every gate of
the flow on 22 December, and the inner pages are joined. The lead judged it
clean but ordinary: w-site-lift works on it. Then: join, free rebuild, every
page looked at in both languages at 1440, 1280, 1024, 768 and 390, an
independent look, then the owner is told.

Social: p1 carousel refused twice (keys as a symbol; not written for
the buyer). The chosen idea now: "Your dashboard is a walk around the
office." (the owner walks from the quotation screen to the CRM, the ERP,
payroll and more; then he sits down: one screen). Words are judged
first, then pictures, then he sees it. p2 script goes to him before the
film is final (4xa). p3: idea chosen, script in work.

To ask the owner once: before 23 December, new due dates for 26 older
rules (recommended yes), else the ledger-map test goes red; and whether
the few new Arabic lines may go through the paid Arabic check
(recommended yes).

## Branches

- Integration: `claude/magical-wright-yhgtbn` (tip at handover is the
  commit that adds this file). Draft PR #66 to main is open; merge it
  once the suite and the PR check are green (4bb).
- Merge helpers are in tools/lead/ (README there; a dirty tree stops a
  join without a word: commit first). What they do: fetch the
  branch, merge, and on conflict take ours for generated files
  (docs/pool-report, docs/rules-register, docs/ledger/rules-in-force.md,
  org/knowledge-pool.json, knowledge-index, org/web-blocks.json,
  skills/web-blocks, docs/plan/rival-gaps.md), merge
  org/pool-ingests.json by union, then regenerate (below).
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

## Services and keys (they do not move with the account)

- Render: staging web service srv-dckg603l550s739hvk20
  (mubinflow-marketing-staging, Standard plan, deploys the integration
  branch; health /marketing/health, sign-in /marketing/sign-in) and
  Postgres dpg-dckg556q1p3s738v3fj0-a (basic_256mb). Env vars on the
  service: SUPABASE_URL, SUPABASE_ANON_KEY, NODE_OPTIONS
  --max-old-space-size=768. The new account's session needs Render
  connected to read or deploy.
- Supabase project "mubinflow-marketing": sign-in only; the owner set
  the staging URL in its URL configuration (4xv).
- Keys: saved on the MubinFlow-Marketing environment (above). RunPod
  network volume mubinflow-gpu-studio, 60 GB, EU-RO-1, no pods. Zernio
  not saved yet (reads only, 4xc). Never ask for a key in chat.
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

## Open after the running units

1. Fix the real suite failures, then merge PR #66 (4bb).
2. The owner's site: concepts, owner pick, build (instant, progress
   bar), owner review, deploy to the existing domain (4vi).
3. App visuals made by our own agents (4wx).
4. Fable session on the pool (4vn), then a Fable audit of the code
   (4vw); workers apply the findings.
5. Pool lines that say "does not need" trip the ambition door: reword
   through ingest (skills/web-developer core-web-vitals.md:38,
   scroll-and-frame-budgets.md:168, library/rich/playbook-3d-menu.md:116,
   skills/creative-director sector-luxury.md:35).
6. tools/lib/social-order-seams.mjs is over 300 lines: split it.
7. 4t (61 packs without a graded run against 60) waits for graded
   runs after go-live.
8. `npm run check` flags older acceptance records in org/acceptance
   (no "filed:" line, no uiBans or doorTrace, missing live file):
   fix them by re-running each unit's checks and refiling.
9. Owner approval needed to delete the branches claude/w-web200-service,
   -platform and -pool (they hold audit notes; the repo is public).

## Reporting to the owner

Short plain text: what changed, what it means, what is next, and any
decision that is theirs. The owner is not technical: make technical
calls and report outcomes. Ask once, with a recommendation, only for
what changes the public face, spends money, contacts people or
deletes live data.
