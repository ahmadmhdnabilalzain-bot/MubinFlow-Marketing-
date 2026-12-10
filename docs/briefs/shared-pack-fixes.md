ROLE: WORKER

# SP1: three shared-pack fixes left by the grade round

Read `CLAUDE.md` ("Worker" and "Everyone") and
`docs/standards/knowledge-pack.md`. Files in scope: `skills/
platform-specs/`, `skills/compliance/`, `skills/trend-analyst/`,
`evals/trend-analyst/`, `evals/platform-specs/`, `evals/compliance/`.

1. **Hashtags.** `platform-specs/organic/instagram.md` gives the
   platform ceiling (30). Keep the ceiling and add the working rule
   the agency uses (3 to 5 relevant hashtags) with its source, as the
   packs fixed in PF3 assume; make every pack that states a hashtag
   count agree (grep `skills/` for "hashtag"; change only the shared
   packs in scope, and list any other pack that disagrees).
2. **Guidance line.** Add to `compliance/SKILL.md` one line that the
   pack is working guidance, not legal advice, and that regulated
   claims go to the client's counsel. No claim of compliance,
   certification or regulator acceptance.
3. **Trend S14.** Read `docs/assessment/confirmation/trend-analyst.md`
   (S14 and "three weakest answers"). Make the pack and its eval
   agree on when the search rule counts as met near the floor: one
   worked example in the pack, and the eval's expected answer matched
   to the pack rule (the pack is the source of truth).

Add one eval item per fix. Checks: `node tools/check-lines.mjs`,
`node tools/check-org.mjs`, `node tools/validate-pack.mjs` for each
pack touched. Branch in your kickoff message; push only there; no
pull request. 45 minutes. Report to session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message.
