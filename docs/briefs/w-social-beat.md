ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. No sub-sessions.

Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_. Paid model calls only through `tools/lib/claude-ask.mjs`
or `tools/lib/usage.mjs`, Claude only (LEDGER 4na), no Gemini text.
Every rule you add has a test that fails when the rule breaks: plant
the fault, see it fail, remove it, see it pass, and say so in the
report. File a live run (real tool, realistic case, today) in
`lab/<your-branch-name>/` (LEDGER 4kg).

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check` (fix:
`npm run gen`), `node tools/check-lines.mjs`.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, checks and planted
faults, live run output path, cost, what is left.

Time limit: 6 hours.

# Unit: our social media work beats fourteen rivals (LEDGER 4nm, 4nh)

## Why
The owner named fourteen to beat on social media: feedbird.com,
mixbloom.com, lyfemarketing.com, 99dollarsocial.com (managed social at
a set price), superside.com (creative as a service), vaynermedia.com,
wearesocial.com, jellyfish.com, monks.com, ogilvy.com, edelman.com
(agencies and networks), whalar.com, viralnation.com (creators and
influencers), ignitesocialmedia.com (social agency). Being merely as
good is not enough (4nh). They are studied for what they offer; no
other country's law, market or dialect enters our packs (4fq).

## Do
1. `org/social-rivals.json`: the fourteen, with the pages read (what
   they deliver: posts per month, platforms, video and short-form,
   community replies, paid social, creator and influencer work,
   listening, reporting and its cadence, turnaround, approval flow,
   prices and plans if public, case results they claim). Read with
   `node tools/web.mjs read|map|crawl` and `node tools/render-text.mjs`;
   notes in `lab/w-social-beat/rivals/`. Public facts only; sign up
   for nothing, contact no one, buy nothing, copy none of their work.
2. Capability matrix `org/social-matrix.json`: one row per capability
   any rival offers or shows, which rivals hold it, and where we hold
   it: the packs (`skills/social-media-manager`,
   `skills/community-manager`, `skills/social-listening`,
   `skills/copywriter`, `skills/video-production`, `skills/film-*`)
   and the code (`packages/social-chain`, `packages/piece-post`,
   `packages/queue`, `packages/connect-meta`, `packages/connect-tiktok`,
   `packages/ad-report`). A row we lack is a gap.
3. Measure, not guess: run our social flow on one realistic UAE case
   (a made-up business, no real client, nothing posted to a live
   account) for one month's plan, and set what it delivers next to
   each rival's entry plan and its top tier (volume, formats, speed,
   reporting). File the table. Paid calls: Claude only; pictures and
   films only within the job's existing caps. If a cap would be
   passed, stop that part and report it.
4. Close gaps in code and packs where it can be done in owned files.
   Each gap you cannot close stays in the matrix with the reason and
   the unit that would close it.
5. Test `tools/social-rivals.test.mjs`: fails when a matrix row held
   by a rival has no holder of ours and no open gap entry, when a
   rival is dropped, or when the measured table is older than 30 days.
6. Map 4nm as enforced (or partial with open gaps) in
   `org/ledger-map/4lc-4mx.json` and update `org/ledger-debt.json`.

## Out of scope
floor-guide files, packages/site-shaders, packages/domain-connect,
seo, ai-search, logo and business-kit files (workers w-seo-beat and
w-brand-beat), rules-unit files. Post nothing to a real account.

## Done when
Matrix and measurements filed, every closable gap closed, the test
fails on planted faults, checks pass. Report the scorecard: where we
beat each rival, where we do not yet, and what closes it.
