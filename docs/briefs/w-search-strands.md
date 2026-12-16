ROLE: WORKER

# Brief: AEO, AIO and SXO join SEO and GEO

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch: `claude/w-search-strands`, from `claude/keen-hawking-l3f8cw`.
Push there only; no pull request. Time limit: 3 hours.

## Goal

LEDGER 4kw: the search service covers five strands, SEO, GEO, AEO,
AIO and SXO (definitions there). Today the packs cover SEO and GEO
well, AEO and AI answers in part (`skills/ai-search/`,
`skills/seo-specialist/frameworks/geo-aeo-strategy.md`,
`zero-click-ai.md`), and SXO hardly at all. Make all five first-class.

## Done when

1. `skills/seo-specialist`: a framework per missing strand at senior
   level (AEO: answer formats, question research, snippet and
   people-also-ask capture, voice, structured answers, Arabic and
   English; AIO: how Google's AI Overviews and AI Mode pick sources,
   what can and cannot be influenced, measurement; SXO: intent match,
   above-the-fold answer, speed, phone reading, internal next steps,
   joint work with the cro-specialist and web-developer). Each with
   dated sources (`sources.md`), UAE-only examples, no promises.
   Update `geo-aeo-strategy.md` and `zero-click-ai.md` so there is no
   overlap or contradiction; link the `ai-search` shared pack.
2. The search artifacts (`assessment-search`, `seo-audit`,
   `seo-change-set`, `ranking-report` in `org/artifacts.json`, their
   templates, examples, contract types and fixtures) carry a section
   per strand, with its checks and report lines. Follow how the
   existing fields are made; `npm run gen` after.
3. `org/services.json`: the `search-optimisation` service name
   describes the five strands (internal name, for example "Search
   (SEO, GEO, AEO, AIO, SXO)"); `available` unchanged.
4. Evals for the seo-specialist cover each new strand (one exam
   question per strand at least), and `validate-pack` passes.
5. Live run (LEDGER 4kg): run the seo-specialist agent (a Sonnet
   subagent from its agent.md and skills) on a realistic UAE case
   (a public site of a UAE business of your choice; read it with
   `node tools/web.mjs read`; no client names in files: describe
   it), producing an assessment with all five strands; file it in
   `lab/search-strands/` with what was checked. No paid calls.
6. A sweep: no file still says the service is only "SEO and GEO" in
   a way that excludes the new strands.

## Out of scope

`site-v3/`, the visual-flow files another worker is changing
(`org/step-record.json`, `skills/industry-playbooks/website-order.md`,
creative-director and generation-specialist packs, `tools/website-*`,
`tools/lib/step-loop.mjs`). `LEDGER.md`, `HANDOVER.md`.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, vitest in
`packages/contract` then `packages/marketing`, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check`,
`node tools/check-lines.mjs`, validate-pack on changed packs. Not the
full parallel test run.

## Report

Files changed, checks with counts, the live run path and a short
summary of what each strand found, anything left open.
