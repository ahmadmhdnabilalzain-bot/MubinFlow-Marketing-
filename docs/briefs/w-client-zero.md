ROLE: WORKER

# Brief: MubinFlow as client zero, through our own chain

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch: `claude/w-client-zero`, from `claude/keen-hawking-l3f8cw`.
Push there only; no pull request. Time limit: 3 hours.

## Why

The owner, on the five landing concepts: "whoever made these concepts
and designed these definitely didn't [know] what the project is
about." That is true. The system requires a signed chain before
any website concept (org/lifecycle): client-brief, research-dossier,
marketing-strategy, brand-guidelines, creative-direction,
assessment-website, website-brief. For our own site, none of these
was made. The concept writer got one paragraph and a list of bans,
and never saw the product. Our own site must go through the same
chain that a paying client goes through.

## Goal and done-when

MubinFlow (mubinflow.ae, by QuotesDone Technologies, Dubai) is opened
as a client with its own job folder, using the 4ki folder system
already in the repo; find it under tools/ and packages/. Each
artifact in the chain above is made by its producer agent and
reviewed by its reviewers, then signed by its signer, all as set in
org/artifacts.json. Each one passes the contract validation that the
repo uses for that artifact. The step records are filed per
org/step-record.json. Stop at a signed website-brief. Do not make
the website-concept.

## What the agents must study first (all of it, cited in each artifact)

- The product itself. Run apps/web and capture the real screens with
  `node --import tsx tools/capture.mjs` (desktop and phone). Do this
  for the client area, checkout, invoices and operator, and for the
  marketing flow from order to approval to delivery. If a screen
  needs data, use seed or example data and label it "Example". File
  the captures in the job folder as the product screen inventory:
  what each screen shows, and which moment of value it proves.
- What we sell: org/services.json, org/product.json, the price list
  and plans in the repo, HANDOVER.md, and LEDGER entries about the
  product, sectors, Marketing and Insurance Brokers, 4kj, 4kl, 4kw.
- The words already approved: docs/reviews/site-v3-copy-review.md.
- The market: UAE only. Competitors and alternatives a UAE owner
  would weigh, such as agencies, freelancers, DIY tools and sector
  software. Use tools/web.mjs (read, map, crawl) and render-text.mjs.
  No other country's market (4fq).

## Rules

1. Every artifact is made by its real agent: a Sonnet subagent set up
   from `agents/<role>/agent.md` and its skills. Never by you, never
   by the lead.
2. Reviews loop until every reviewer agrees (4kf). Every point is
   answered, either done or refused with a reason.
3. The client-brief records the owner's facts. Where a fact is not in
   the repo, write it as an open question; do not invent it. List
   every open question at the top of the client-brief. The lead will
   take them to the owner.
4. The marketing-strategy must state, in plain words:
   - what MubinFlow is;
   - who buys it;
   - the moment the buyer feels its value;
   - why it beats each alternative;
   - what proof we can show today;
   - the one thing the landing page must make a visitor believe.
5. creative-direction must load
   `skills/creative-director/frameworks/sector-technology.md`. It
   names which real screens carry the landing page, and why.
6. Site copy uses "smart", never "AI" (4kl). No compliance,
   certification or regulator claims. No invented figures, clients or
   reviews. British spelling. MSA for any Arabic. Lines of 80
   characters or fewer.
7. No picture-model calls. Gemini only if a reviewer kit requires it,
   for at most 0.30 USD in total, logged in the job folder's cost
   file.

## Understanding check (live scenario, 4kg)

Before you report, give a fresh Sonnet subagent only the signed
marketing-strategy and creative-direction, and ask it ten questions
about the business. The answers must be checkable in the repo, for
example what a client gets, who approves, what Insurance Brokers
does, and what is live versus coming. Grade each answer against the
repo and file the questions, answers and grades. A wrong answer
means the artifact goes back to its maker. Fix it, then re-run the
check.

## Checks

- `node tools/check-lines.mjs`
- the contract validation for each artifact
- `node --test tools/*.test.mjs`
- `npm run -s check:a`

## Report

The job number and folder; each artifact with its maker, reviewers,
rounds and signer; the screen inventory; the open questions for the
owner; the understanding check score; costs.
