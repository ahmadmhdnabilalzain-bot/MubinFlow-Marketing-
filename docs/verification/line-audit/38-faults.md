# Line audit, unit 38: faults

Line numbers are those of the text as read.

- skills/quality-reviewer/frameworks/field-data-after-launch.md, line 75.
  Said: ## Read today (2026-12-14)
  Now: ## Read on 2026-12-14
  Why: "today" is false on any later day
- skills/quality-reviewer/frameworks/marks-through-the-chain.md, line 120.
  Said: If a hop drops the credentials, write it once in `tools.md` for the host
  and tell the operations manager; do not stop the piece.
  Now: If a hop drops the credentials, note it once in the review record and
  tell the operations manager; do not stop the piece.
  Why: an agent cannot edit a pack file during a job
- skills/quality-reviewer/frameworks/website-standard.md, line 95.
  Said: 2.5 s or less, INP 200 ms or less, CLS 0.1 or less, hero 1 MB or less,
  first load 3 MB or less, the lazy scene on its own written budget.
  Now: 2.5 s or less, INP 200 ms or less, CLS 0.1 or less; for the first view,
  hero 1 MB or less and 3 MB or less in all; the lazy scene on its own written
  budget.
  Why: the weight cap is for the first view only (settled: websites)
- skills/quality-reviewer/frameworks/words-on-screen-and-captions.md, line
  131.
  Said: export (the bidi check above)
  Now: export (the bidi check below)
  Why: the check it points to comes later in the file
- skills/quality-reviewer/library/measured-qc/design-print-qa.md, line 22.
  Said: In print, body at 8 pt or more for English and 9 pt or more for Arabic,
  which needs more height for the same legibility [judgment].
  Now: In print, body at 9 pt or more in every language (10 to 12 pt for long
  running text); Arabic needs more height than Latin for the same legibility
  [judgment].
  Why: settled: 9 pt floor on a printed document, Arabic too
- skills/quality-reviewer/library/measured-qc/design-print-qa.md, line 105.
  Said: a PDF/X pass needs the printer's preflight or Acrobat's (paid tools; the
  managing-director agent settles).
  Now: a PDF/X pass needs the printer's preflight or Acrobat's (a paid tool we
  do not have needs the owner).
  Why: a new paid tool needs the owner, not the managing director
- skills/quality-reviewer/library/measured-qc/design-print-qa.md, line 133.
  Said: FOGRA39 is the usual coated-paper reference characterisation for
  European offset print [S6827] [unverified: the page did not load]; ask the
  printer which profile their press uses.
  Now: Ask the printer which profile the press uses; when none is named, PSO
  Coated v3 (FOGRA51) for coated and PSO Uncoated v3 (FOGRA52) for uncoated
  (FOGRA39 is the older coated reference [S6827] [unverified: the page did not
  load]).
  Why: settled colour profile when the printer names none
- skills/quality-reviewer/library/measured-qc/design-print-qa.md, line 167.
  Said: FOGRA39 is a reference, not a rule [S6827] [unverified: the page
  returned 404 on 2026-12-14].
  Now: with none named, use the profile in section 4; FOGRA39 is the older
  reference [S6827] [unverified: the page returned 404 on 2026-12-14].
  Why: settled colour profile when the printer names none
- skills/quality-reviewer/library/measured-qc/timed-text-conformance.md, line
  84.
  Said: T = r"(\d+):(\d+):(\d+)[,.](../../frameworks/\d+)"
  Now: T = r"(\d+):(\d+):(\d+)[,.](\d+)"
  Why: a link path had been pasted into the regex, so the reader matched nothing
- skills/quality-reviewer/library/measured-qc/qc-tools-register.md, line 8.
  Said: means read today from the project's own licence file or page
  Now: means read that day from the project's own licence file or page
  Why: "today" is false on any later day
- skills/quality-reviewer/library/measured-qc/qc-tools-register.md, line 14.
  Said: **Paid** (paid or needs a person's sign-in; the managing-director agent
  settles)
  Now: **Paid** (paid or needs a person's sign-in; a new paid tool needs the
  owner)
  Why: a new paid tool needs the owner
- skills/quality-reviewer/library/measured-qc/qc-tools-register.md, line 78.
  Said: service.** The managing-director agent settles. The reviewer names the
  row
  Now: service.** A new paid one needs the owner. The reviewer names the row
  Why: a new paid tool needs the owner
- skills/quality-reviewer/library/measured-qc/qc-tools-register.md, line 99.
  Said: - A paid suite: the managing-director agent settles under the standing
  rules; the reviewer names the row and holds it.
  Now: - A paid suite: it needs the owner; the reviewer names the row and holds
  it.
  Why: a new paid tool needs the owner
- skills/quality-reviewer/library/measured-qc/measured-qc-run.md, line 14.
  Said: ## Steps 1. **Take the inputs.**
  Now: ## Steps You have no command line: these commands are run by the host or
  by someone with the tools. Ask for their output; with none, the row is `held
  for machine check`, never a pass. 1. **Take the inputs.**
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/measured-qc/measured-qc.md, line 16.
  Said: ## 1. Read the file before you read the picture (ffprobe, MediaInfo)
  Now: You have no command line: these commands are run by the host or by
  someone with the tools. Ask for their output; with none, the row is `held
  for machine check`, never a pass. ## 1. Read the file before you read the
  picture (ffprobe, MediaInfo)
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/measured-qc/web-qa-run.md, line 12.
  Said: ## Steps 1. **Take the address
  Now: ## Steps Your tools are `web_read`, `web_capture` and `site_check`.
  Lighthouse, axe and Playwright runs need a command line you do not have: use
  their supplied output, else write the row `held for machine check`. 1.
  **Take the address
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/measured-qc/web-qa-run.md, line 16.
  Said: (home, product, form, Arabic home)
  Now: (home, product, form, each language's home)
  Why: only the languages the client chose
- skills/quality-reviewer/library/measured-qc/web-qa.md, line 104.
  Said: - Each at 390 px (phone), 768 px (tablet) and 1440 px (laptop), in
  English and in Arabic with `dir="rtl"`.
  Now: - Each at 390 px (phone), 768 px (tablet) and 1440 px (laptop), in each
  language the client chose (Arabic with `dir="rtl"`).
  Why: 5bf: no default languages
- skills/quality-reviewer/library/review-method/approach-fit.md, line 27.
  Said: A Gulf-register Arabic line for a mixed audience, or an English-only cut
  for an Arabic-first audience, is a misfit.
  Now: A dialect the client did not ask for, or a cut that drops a language the
  brief names, is a misfit.
  Why: the client chooses language and dialect (5bf, 4um)
- skills/quality-reviewer/library/review-method/arabic-proof-rows.md, line 32.
  Said: **Sense (eye, aloud):** read it at speaking pace.
  Now: **Sense (as speech):** read it at speaking pace.
  Why: the agent cannot read aloud
- skills/quality-reviewer/library/review-method/back-translation-panel.md,
  line 85.
  Said: - The piece passes only when all three pass and there is no drift.
  Now: - This read passes only when all three pass and there is no drift. It is
  an extra read: Arabic is served only after the Arabic gate with the Opus
  second check (4me, 4mn).
  Why: settled: the reader panel alone passes nothing
- skills/quality-reviewer/tools.md, line 39.
  Said: - **The capture tool**: `node tools/capture.mjs <url> --out <dir>
  [--video]` gives the desktop and phone pictures and a scroll film you judge
  from. It reads and scrolls; it never clicks, so a gated page is judged at
  its door.
  Now: - **The capture tool** (`web_capture`; `site_check` with `film` for
  scroll films) gives the desktop and phone pictures you judge from. It reads
  and scrolls; it never clicks, so a gated page is judged at its door. You
  have no command line: where a file here or in this pack shows a command, use
  its supplied output or write the row `held for machine check`.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/tools.md, line 50.
  Said: scores off 100 and names what it saw. Run: `pnpm --filter
  ./packages/site-judge judge slop <build-dir|url> [--pages / /x] [--ar-path
  /ar] [--json]`. A check that fires is a question, not a verdict
  Now: scores off 100 and names what it saw. `site_check` reports them. A check
  that fires is a question, not a verdict
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/frameworks/words-on-screen-and-captions.md, line 79.
  Said: rule one guide away by destination. Run `node
  skills/quality-reviewer/scripts/caption-timing.mjs caption <shot_s> <text>`;
  it prints both counts and both rates.
  Now: rule one guide away by destination. Work both counts and both rates by
  the rule above (the sum in
  `skills/quality-reviewer/scripts/caption-timing.mjs`, which you cannot run)
  and show them.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/frameworks/words-on-screen-and-captions.md, line
  140.
  Said: Run `caption-timing.mjs endcard <chars> [<chars2>] [--number] [--price]
  --film <seconds>`; it prints both holds and the share.
  Now: Work both holds and the share by the sum above (the same one
  `caption-timing.mjs` holds).
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/frameworks/reference-sets.md, line 56.
  Said: a capture made for that session (`node --import tsx tools/capture.mjs
  <url>`), and the capture is deleted when the session ends.
  Now: a `web_capture` made for that session, and the capture is deleted when
  the session ends.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/measured-qc/timed-text-conformance.md, line
  65.
  Said: ## 3. A check you can run: the ten-line reader Run [run here]
  Now: ## 3. A check for a host with a shell: the ten-line reader You have no
  command line: ask the host for its output, or check the cues by eye against
  the rows below. Run [run here]
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/measured-qc/video-metrics.md, line 14.
  Said: ## What was run, and what was not
  Now: ## What was run, and what was not You have no command line: these
  commands are run by the host. Ask for their output; with none, the row is
  `held for machine check`.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/review-method/acceptance-sampling.md, line
  63.
  Said: 3. Run `node scripts/oc-plan.mjs --lot N --find --aql p --lq q`. Done
  when it prints n and c and the curve.
  Now: 3. Take n and c from the table below or the inspection tables. For
  another point, ask the host to run `scripts/oc-plan.mjs` (you have no
  command line). Done when n and c are written.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/review-method/arabic-proof-rows.md, line 30.
  Said: 1. **Mechanics (script):** run the lint. Done when each finding is fixed
  or marked intended with a reason.
  Now: 1. **Mechanics (script):** read the lint's output; you have no command
  line, so with none, check section 2's list by eye and say so. Done when each
  finding is fixed or marked intended with a reason.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/review-method/provenance-check.md, line 76.
  Said: 3. **Look for a manifest.** Run `node scripts/c2pa-sniff.mjs file`. Exit
  0 means marks found, 1 means none.
  Now: 3. **Look for a manifest.** Use the supplied output of
  `scripts/c2pa-sniff.mjs` (exit 0: marks found, 1: none); you have no command
  line, so with none write `held for machine check`.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/review-method/provenance-check.md, line 28.
  Said: That needs a validator such as the open-source c2patool or an online
  verifier; the brief forbids downloading other binaries, so none was run. The
  managing-director agent settles (or a tool the lead approves). No SynthID
  detector was run.
  Now: That needs a validator such as the open-source c2patool or an online
  verifier; none is installed, so none was run and the row is held (a paid one
  needs the owner). No SynthID detector was run.
  Why: "the brief" and "the lead" are build-time notes the agent cannot act on
- skills/quality-reviewer/library/review-method/review-method-run.md, line 30.
  Said: 6. **Run the mechanical checks:** the Arabic lint, the probe and caption
  scripts where they apply
  Now: 6. **Read the mechanical checks:** the output of the Arabic lint, probe
  and caption scripts where they apply (you have no command line)
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/library/review-method/review-method-run.md, line 79.
  Said: critical. Panel of five: three mark the same word as stiff.
  Now: critical. Panel of three: two mark the same word as stiff.
  Why: the reader panel has three readers, not five
- skills/quality-reviewer/library/review-method/claim-substantiation.md, line
  120.
  Said: most clients choose a comparison of their own past instead.
  Now: offer a comparison with their own past instead [judgment].
  Why: unsourced claim about what most clients choose
- skills/quality-reviewer/library/review-method/defect-root-cause.md, line
  146.
  Said: this goes to the lead for a rule change, not to a single maker.
  Now: this goes to the operations manager for a rule change, not to a single
  maker.
  Why: there is no "lead" seat in the agency
- skills/quality-reviewer/library/review-method/gulf-register-rubric.md, line
  67.
  Said: 8. **Sound.** Read aloud (for voice and video):
  Now: 8. **Sound.** As spoken (for voice and video):
  Why: the agent cannot read aloud
- skills/quality-reviewer/library/review-method/platform-policy-rows.md, line
  14.
  Said: - Read today: the Google Ads
  Now: - Read 2026-12-14: the Google Ads
  Why: "today" is false on any later day
- skills/quality-reviewer/playbooks/audit-finished-film.md, line 74.
  Said: fail the file that is over. Run `node
  skills/quality-reviewer/scripts/size-to-bitrate.mjs <cap_mb> <seconds>
  [audio_kbps] [measured_mbps]`.
  Now: fail the file that is over. You have no command line: work the sum below
  (the same one as `skills/quality-reviewer/scripts/size-to-bitrate.mjs`) and
  show it.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/playbooks/audit-finished-film.md, line 101.
  Said: 3. List the frame number of every flash and run `node
  skills/quality-reviewer/scripts/flash-window.mjs <fps> <frames...>`: it
  counts flashes in any one-second window; over three fails.
  Now: 3. List the frame number of every flash and count the flashes in any
  one-second window (the count
  `skills/quality-reviewer/scripts/flash-window.mjs` makes; you have no
  command line); over three fails.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/playbooks/check-contact-points.md, line 13.
  Said: (`site-runtime`), and the frame viewer (`viewer-frames`) decodes each QR
  from the export. A contact point with no contact test is `held: contact
  test`, never `pass`.
  Now: (`site-runtime`). No tool of yours decodes a QR: ask for the decoded
  string from the export, with its tool and date. A contact point with no
  contact test is `held: contact test`, never `pass`.
  Why: no viewer question or agent tool decodes a QR code
- skills/quality-reviewer/playbooks/check-contact-points.md, line 71.
  Said: - QR: decoded from the exported file by the frame viewer, at screen size
  and, for print, from the proof image;
  Now: - QR: the supplied decode of the exported file, at screen size and, for
  print, of the proof image;
  Why: no viewer question or agent tool decodes a QR code
- skills/quality-reviewer/playbooks/hold-or-release.md, line 71.
  Said: the link is opened and the QR decoded in Chromium on the throttled phone
  profile (390 by 844, touch), with the date and result
  Now: the link is opened on the phone profile and the QR's decoded string from
  the export is supplied, with the tool, date and result
  Why: no viewer question or agent tool decodes a QR code
- skills/quality-reviewer/playbooks/critique-rendered-work.md, line 11.
  Said: the staged address, or the capture made with `node tools/capture.mjs
  <url> --out <dir>`.
  Now: the staged address, or a `web_capture` of it.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/playbooks/label-the-piece.md, line 153.
  Said: (creator label "creator labeled as smart-made")
  Now: (creator label "Creator labeled as AI-generated")
  Why: "smart, not AI" is for product copy only; a platform label keeps its own
  words
- skills/quality-reviewer/playbooks/review-a-page-film.md, line 41.
  Said: 2. Shoot at a size the judge can read. The capture's scroll film is a
  slow scroll top to bottom (`tools/capture.mjs --video`).
  Now: 2. Shoot at a size the judge can read. `site_check` with `film` makes a
  slow scroll film top to bottom; other films are supplied by the builder.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/playbooks/review-a-page-film.md, line 86.
  Said: Reach the Arabic edition with `capture.mjs --lang ar`.
  Now: Give `site_check` the Arabic edition's own address.
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/playbooks/review-a-website.md, line 61.
  Said: - The build machine has no graphics card, so frame rate is not measured
  here; sizes and counts are.
  Now: - Your tools give no frame rate (a film marked `gpu: false` drew in
  software); sizes and counts are measured.
  Why: the repository can capture with a graphics card; say only what the tools
  give
- skills/quality-reviewer/playbooks/accept-voice-effects-music.md, line 54.
  Said: Missing papers stop the spend; no test replaces them.
  Now: Missing papers stop the spend; no test replaces them. An ElevenLabs bed
  goes in no client piece until the Scale plan is held (a new plan needs the
  owner).
  Why: settled: ElevenLabs music needs the Scale plan
- skills/quality-reviewer/playbooks/review-generation-plan.md, line 55.
  Said: your own. Run `node skills/quality-reviewer/scripts/nine-in-ten.mjs
  <cost:rate> ...` with one `cost:first-attempt-rate` per asset; it prints
  expected, nine-in-ten and ceiling. Then
  Now: your own. You have no command line: work expected, nine-in-ten and
  ceiling from each asset's `cost:first-attempt-rate` (the sum
  `skills/quality-reviewer/scripts/nine-in-ten.mjs` makes) and show the
  working. Then
  Why: the agent has no shell; an instruction to run a command cannot be
  followed
- skills/quality-reviewer/playbooks/search-for-look-alikes.md, line 35.
  Said: Add: the national register of each market of use;
  Now: Add: the UAE national register;
  Why: UAE only (4fq)
- skills/quality-reviewer/playbooks/search-for-look-alikes.md, line 93.
  Said: - Searching one register for a mark that will run in twelve markets.
  Now: - Searching only the international database, not the UAE register.
  Why: UAE only (4fq)
- skills/quality-reviewer/playbooks/review-under-deadline.md, line 20.
  Said: a product shown wrong); how many markets it reaches; how close
  Now: a product shown wrong); how widely it runs; how close
  Why: UAE only (4fq)
- skills/quality-reviewer/uae.md, line 44.
  Said: a left hand offering or taking food or a gift is avoided where the shot
  allows [unverified: no page read]; no pointing the sole of a foot
  [unverified: no page read].
  Now: a left hand offering or taking food or a gift is avoided where the shot
  allows [unverified: no page read].
  Why: the same sole-of-foot rule was written twice in one row
- skills/scrapecreators/SKILL.md, line 23.
  Said: uses public pages only, read with `tools/web.mjs`. The
  Now: uses public pages only, read with the `web_read` tool. The
  Why: agents have no command line; the tool they hold is web_read
- skills/scrapecreators/SKILL.md, line 40.
  Said: client set (credits-and-costs.md).
  Now: order's budget (credits-and-costs.md).
  Why: spend inside an order's budget is the only spend agents settle (4gi)
- skills/scrapecreators/SKILL.md, line 71.
  Said: single paid reads inside the budget the client set, analysis,
  Now: single paid reads inside the order's budget, analysis,
  Why: same: the ceiling is the order's budget
- skills/scrapecreators/SKILL.md, line 74.
  Said: - Prepared for the client to release (release level, LEDGER 4a): any
  batch above the stated budget, any contact
  Now: - A batch above the order's budget is the owner's decision (4gi). -
  Prepared for the client to release (release level, LEDGER 4a): any contact
  Why: a client does not release spend of our credits; new spend is the owner's
  (4gi)
- skills/scrapecreators/credits-and-costs.md, line 53.
  Said: Compare with the budget the client set. Over it: stop and ask.
  Now: Compare with the order's budget. Over it: stop; more spend is the owner's
  decision (4gi).
  Why: who is asked was not said
- skills/scrapecreators/credits-and-costs.md, line 95.
  Said: stop at the ceiling and ask the managing director; a top-up is a spend
  decision, never the agent's.
  Now: stop at the ceiling and report to the managing director; a top-up is the
  owner's decision (4gi).
  Why: the managing director settles only spend inside an order's budget
- skills/scrapecreators/ad-libraries.md, line 26.
  Said: rival's commercial ads is the Meta Ad Library website, read through a
  provider that scrapes it. Say so in every deliverable.
  Now: rival's commercial ads is the Meta Ad Library website (the trend
  analyst's `read-ad-library` playbook). The provider endpoints below are not
  called while this pack is held (4ic, 4uo). Say what was not read in every
  deliverable.
  Why: said a paid scraper was the way to read, while the pack is held
- skills/scrapecreators/ad-libraries.md, line 55.
  Said: part of the product. A rival's paid ads are read through the vendor
  endpoints above and the official libraries, or reported as not read.
  Now: part of the product. A rival's paid ads are read from the official
  libraries' public pages (the vendor endpoints above only once the hold is
  lifted), or reported as not read.
  Why: sent the agent to held paid endpoints
- skills/scrapecreators/ad-libraries.md, line 94.
  Said: anywhere before reporting an advertiser as absent [S24].
  Now: anywhere before reporting an advertiser as absent [S25].
  Why: cited the Meta API page for a Google rule
- skills/scrapecreators/how-the-api-works.md, line 116.
  Said: - Retry on a 5xx: yes, up to a few times with a 30-second client
  timeout; no retry on 4xx, which cost nothing and will not change.
  Now: - Retry on a 5xx: once after a pause, at most twice, with the 45-second
  timeout (errors-and-recovery.md); no retry on a 4xx, which will not change.
  Why: contradicted the 45 s floor and the twice-only retry rule
- skills/scrapecreators/integrations.md, line 6.
  Said: (how-the-api-works.md). These are the other doors; know them so a person
  can choose one.
  Now: (how-the-api-works.md). These are the other doors; know them so the owner
  can choose one.
  Why: there is no person of ours to choose; the owner does
- skills/scrapecreators/integrations.md, line 18.
  Said: - Use: interactive research by the client's own user. It spends the same
  credits.
  Now: - Use: not part of the product; only if the owner asks for it. It spends
  the same credits.
  Why: offered a client's user spending our credits
- skills/scrapecreators/integrations.md, line 80.
  Said: - A person doing a one-off look in a chat: the MCP server, under a key
  with a small credit limit.
  Now: - A one-off look the owner asks for in a chat: the MCP server, under a
  key with a small credit limit.
  Why: there is no person of ours doing look-ups
- skills/scrapecreators/recipes-community.md, line 66.
  Said: comments hourly only if the client sets the budget; use the
  Now: comments hourly only inside the order's budget; use the
  Why: spend is bounded by the order's budget (4gi)
- skills/scrapecreators/recipes-competitors.md, line 74.
  Said: 17 per cent. Read: Rimal posts a decent amount and loses on reach per
  post (about 5.5k median against A's 9k); the cause is a hypothesis
  Now: 17 per cent. Read: Rimal posts a decent amount and loses on reach per
  post (about 5.5k plays a post on average against A's 9k); the cause is a
  hypothesis
  Why: the figures are averages (61k/11, 180k/20), not medians
- skills/scrapecreators/routes.md, line 46.
  Said: Price the job before asking; a vendor key and a payment need a person's
  release (SKILL.md, Acting alone).
  Now: Price the job before asking; a vendor key and a payment need the owner's
  release (SKILL.md, Acting alone).
  Why: only the owner releases a key or a payment
- skills/scrapecreators/sources.md, line 4.
  Said: so those pages were read through a web reader. The TikTok Commercial
  Content Library help page refused automated access; the pack states its
  coverage with [unverified].
  Now: so those pages were read through a web reader. The TikTok Commercial
  Content Library help page refused automated access on 2026-12-10; it was
  read on 2026-12-14 (S14612).
  Why: stale: the coverage is now sourced, not unverified
- skills/scrapecreators/terms-and-privacy.md, line 30.
  Said: discretion; the agreement is under Texas law. [S31]
  Now: discretion; the vendor's terms name their own governing law. [S31]
  Why: named another country's law (4fq)
- skills/scrapecreators/tiktok.md, line 124.
  Said: (free in the base price) before the AI transcript, which costs 1 to 10
  credits a minute.
  Now: (free in the base price) before the AI transcript: 1 credit up to 120
  seconds, or 10 a started minute with long transcription on.
  Why: price did not match the vendor's figures in credits-and-costs
- skills/seo-specialist/SKILL.md, line 66.
  Said: ## The agency's tools (use them, then judge)
  Now: ## The agency's tools (use them, then judge) `site-audit` runs from a
  command line, which you do not have: work from a supplied `audit.json`;
  without one, its checks are `not run`.
  Why: told an agent with no command line to run the audit tool
- skills/seo-specialist/frameworks/answer-engine-optimisation.md, line 108.
  Said: site; say "not measured" and test a few spoken queries by hand.
  Now: site; say "not measured": no agent tool speaks a query.
  Why: an agent cannot test spoken queries by hand
- skills/seo-specialist/frameworks/answer-engine-optimisation.md, line 129.
  Said: location, weekly; record owner of the box, if any, and the date.
  Now: location, weekly; record owner of the box, if any, and the date (where
  the tool cannot set the location, say so in the record).
  Why: an agent cannot always choose where it looks from
- skills/seo-specialist/frameworks/ai-overviews-ai-mode.md, line 77.
  Said: what the answer says about the client's facts. Done when each query has
  a dated row.
  Now: what the answer says about the client's facts. Where the tool cannot set
  the location, the row says so. Done when each query has a dated row.
  Why: an agent cannot always choose where it looks from
- skills/seo-specialist/frameworks/arabic-english-search-craft.md, line 117.
  Said: ## Two Arabic markets, kept as separate rows Searchers in different
  countries, and in different registers, use different words for the same job,
  so one Arabic row is wrong. Example (invented clinic chain, clear aligners):
  a formal written phrase and a spoken colloquial one are two rows, each with
  its country, its intent, its source and the page type the live results show
  (clinic page, price guide, forum thread, aggregator). Method: for each
  phrase read the results in that country, in that language; do not copy a
  tool's
  Now: ## Two Arabic registers, kept as separate rows Searchers in the UAE write
  in different registers and use different words for the same job, so one
  Arabic row is wrong. Example (invented clinic chain, clear aligners): a
  formal written phrase and a spoken colloquial one are two rows, each with
  its register, its intent, its source and the page type the live results show
  (clinic page, price guide, forum thread, aggregator). Method: for each
  phrase read the UAE results in that language; do not copy a tool's
  Why: taught research for other countries (UAE only, 4fq)
- skills/seo-specialist/frameworks/core-web-vitals.md, line 116.
  Said: Visitors are mostly on mobile and on strong networks, but the test
  Now: Visitors are mostly on mobile and on strong networks [judgment], but the
  test
  Why: unsourced claim without a tag
- skills/seo-specialist/frameworks/executive-seo-communication.md, line 123.
  Said: review; open it at the next meeting.
  Now: review; open it in the next report.
  Why: there are no meetings
- skills/seo-specialist/frameworks/forecasting-testing.md, line 80.
  Said: ## Advanced methods 1. Matched-pair split.
  Now: ## Advanced methods Agents run no code: the estimates below need output
  supplied to the task; without it, say `not measured`. 1. Matched-pair split.
  Why: told an agent with no shell to compute with code
- skills/seo-specialist/examples/tharwa-ranking-report.md, line 41.
  Said: click rate fell from 2.4 to 2.0 per cent:
  Now: click rate fell from 2.0 to 1.9 per cent:
  Why: did not match the scorecard: 331/16,300 and 410/21,300
- skills/seo-specialist/SKILL.md
  line 120. Said: web-developer applies fixes on the live site under a mandate.
  Now: every change is the client's release.
  Why: LEDGER rule in org/settled: after delivery we hold no access and keep
  no watch on a client website.
- skills/operations-manager/checklists/signoff-website-launch.md
  line 3. Said: a site is English and Arabic.
  Now: the order's languages.
  Why: 5bf.
- skills/operations-manager/checklists/signoff-website-launch.md
  line 19. Said: both editions required.
  Now: the chosen ones.
  Why: 5bf: the client chooses the languages of each order.
- skills/operations-manager/checklists/signoff-website-launch.md
  line 26. Said: both editions.
  Now: every edition.
  Why: 5bf.
- skills/quality-reviewer/library/measured-qc/web-qa-run.md: held a
  real-iPhone pass for any order; now for the owner's own site only, else
  emulated.
- skills/quality-reviewer/library/measured-qc/web-qa.md: offered a device farm
  or physical phone for clients; now emulated, stated as an engine pass.
- skills/quality-reviewer/library/measured-qc/web-qa.md: payment-flow run
  named a real iPhone route; now emulated, real only on the owner's own site.
- skills/quality-reviewer/playbooks/review-a-page-film.md line 36: said:
  "always four films, English and Arabic"; now: "films for each language the
  client asked"; why: language is asked of every client (5bf).
- skills/quality-reviewer/playbooks/review-a-website.md line 38: said: "Arabic
  edition step unconditional"; now: "only where the client asked for Arabic";
  why: language is asked of every client (5bf).

- `skills/quality-reviewer/owner-terms.md` line 19: states two prices,
  while 5ca sets every price to 0 and forbids stating a figure.

- skills/scrapecreators/recipes-trends.md (page reading, reading-4): said
  "rising" on two counts; now ratio 2.0 and second source. Rule settled: rising.
- skills/scrapecreators/terms-and-privacy.md (page reading, reading-4): said
  outreach on release; now we send none. Rule 4uf.
- skills/scrapecreators/tiktok.md (page reading, reading-4): said fetch media
  the client will use; now study only. Rule 4pk, 4mt.

## Page reading, part D

- skills/quality-reviewer/frameworks/voice-and-likeness-stop.md a consent row
  cleared a clone that the rest of the pages stop.
- skills/quality-reviewer/library/measured-qc/design-print-qa.md an agent
  approved spending money.
- skills/quality-reviewer/library/measured-qc/web-qa.md a pass waited on the
  owner.
