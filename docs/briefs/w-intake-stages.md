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
Before reporting, run `node --test tools/reference-consumers.test.mjs`:
any new tool or export that makes or judges with a model must call
`ensureReferences` / `marketingEnsureReferences` first and be listed in
`org/reference-consumers.json` (LEDGER 4ny).

# Unit: w-intake-stages — the order conversation asks set questions

## Goal (LEDGER 4pj, with 4ph and 4pi)
The agent who takes a client's order asks a set of staged questions
for the service ordered, so the build starts from a complete brief.
Today the intake chat (LEDGER 4lm, 4lq, 4ls;
`packages/contract/src/marketing-intake-chat.ts`,
`org/intake-fields.json`, `tools/lib/intake-gate.mjs`) leaves the
questions to the agent and holds only a floor of three facts. The
owner now sets the questions. Website first, then every other
service on the same pattern.

## The website stages (owner's words; keep them, wording may be
polished but not changed in meaning)
1. Business and conversion goal
   - "In one plain sentence, what do you sell and who is your ideal
     buyer?" (this answer also gives the sector: 4pi, open question,
     never a list of our sectors)
   - "When someone lands on your site, what is the single most
     important action you want them to take?" (book a call, buy,
     request a quote, WhatsApp you)
   - "Why do your best customers choose you over your top two
     competitors?"
2. Brand vibe and visual taste
   - "Share two or three websites you love, even outside your
     industry, and tell me in a few words what you like about each."
     These become the order's client benchmarks (see decision 4).
   - "If your brand walked into a room, how would it feel?" with
     three clear choices, e.g. ultra-luxury and minimal / bold,
     high-energy and modern / warm, trustworthy and approachable.
   - "Do you already have a logo, brand colours (HEX codes), or
     product and team photos, or are we creating the visual identity
     from scratch?"
3. Scope and practical logistics: a single high-converting landing
   page or several pages (services, about, case studies); which
   tools the site must connect to (WhatsApp, booking, CRM, payment,
   email).
4. Technical and launch logistics: "Do you already own your domain
   name, and do you know who holds the login?"; "Where is your
   traffic coming from?"; "Who will update text, prices or blog
   posts after launch?"
5. Local details: does the footer need a UAE trade licence number,
   a TRN, or a sector permit number (for example a RERA permit for
   property, a DHA licence for a clinic)? We only display what the
   client gives; we never claim or imply compliance.

Lead additions for the website: languages (English, Arabic or both;
site Arabic is MSA); an existing site to keep or replace (the current
upgrade/new scenario); the launch date the client needs; where form
enquiries must arrive.

## Guardrails (owner's)
- "I don't know what I want": if the client names no reference
  sites, the agent proposes three curated style directions (e.g. dark
  editorial luxury, clean Swiss tech, warm minimalist) and asks them
  to pick one.
- Missing copy or photos: the brief gets `assetsMissing: true` (per
  kind: copy, photos, logo); the build then writes placeholder
  conversion copy and makes brand pictures with Nano Banana 3 only
  (4pc), and they are marked as placeholders for the client.
- Scope lock: before the chat ends the agent summarises the exact
  deliverable list (e.g. "1 home page + 3 service pages + English and
  Arabic + WhatsApp link") and the client types "Confirmed". No order
  moves to building without that confirmation on the current list;
  a change after it needs a new confirmation.

## Decisions
1. Question sets are data: `org/intake/<service>.json` (stages,
   questions in English and MSA Arabic, the field each answer fills,
   required or optional, guardrails). The contract mirrors them; a
   test fails when the two differ. Replace the website's three-fact
   floor with these required fields (keep `contact`).
2. The agent asks in stage order, may rephrase and follow up, may
   skip a question the client has already answered, and records each
   answer against its field. The gate refuses the order while a
   required field is empty, `sector` is unset (4ph/4pi), or the
   deliverable list is unconfirmed.
3. Other services: write a question set for every service a client
   can order or is listed as coming in `MARKETING_SIGNUP_COMING`
   (search optimisation, email and messaging, conversion, logo and
   identity) and the social and paid services in
   `org/services.json`, on the same five-stage pattern: business and
   goal; taste and references; scope; technical and launch; local
   details; plus the three guardrails. Draft them from each service
   agent's own pack (its playbooks name what that service needs) and
   record which pack file each question came from.
4. Client reference sites: stored on the order as client benchmarks
   (URL plus what they like), captured through `tools/capture.mjs`
   into the private references repo (never this repo, 4mg), and read
   by makers and the judge beside the floor references for the
   order's sector. They never lower the floor (4nt).
5. Sector (4ph/4pi): the stage-1 question resolves it; the sector
   field and its gate already exist on `claude/w-ref-sector`, which
   keeps the schema and the "new sector added" logic. You own the
   conversation and the questions. If you need its code before it
   lands on keen-hawking, merge `origin/claude/w-ref-sector`.

## Done when
Tests, each with a planted fault seen to fail: every service has a
question set; set and contract agree; a missing required answer, an
unset sector, or an unconfirmed or changed deliverable list blocks
the order; no reference sites triggers the three directions; missing
assets sets the flag; client sites are stored as benchmarks.

Live run in `lab/w-intake-stages/`: three Sonnet intake chats with a
simulated client (also Sonnet, playing a realistic UAE business),
transcripts filed: (a) a dental clinic, new site, has a logo and
photos; (b) a client with no reference sites and no copy or photos
(both guardrails fire); (c) a social-media order, to show the
pattern on a second service. Cost under USD 3; report it. No judge
calls (4oj), no picture generation (4pe).

## Out of scope
`packages/media-gen/**`, `tools/lib/motion-notes.mjs`,
`tools/lib/reference-index.mjs` and the sector schema
(w-ref-sector), judge code, `packages/runner/**`.
