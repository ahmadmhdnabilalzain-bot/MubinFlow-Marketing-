ROLE: WORKER

# Brief: round 16 (words: copy, story and hooks)

Owner direction (`LEDGER.md` 4dq, with 4dm, 4cc, 4dn): the words
must be as strong as the media. Copywriting, stories and hooks get
the Higgsfield programme: study the best sources, measure blind,
score strictly, close the gaps. Today the craft is spread across
`skills/copywriter/` (`headlines-hooks-ctas.md`,
`verbal-hooks-retention.md`, `copy-structures.md`, the script
playbooks), `skills/creative-director/` (`story-structures.md`,
`ownable-idea-and-hero-story.md`, `concept-routes.md`) and
`skills/social-media-manager/` (`hooks.md`,
`retention-engineering.md`, `retention-analytics.md`).

## Rules for every unit

- Touch only the files your unit names; other fixes go in your
  report.
- Facts carry a source and a date, or a `[judgment]` tag. A claim
  about what works (a hook rate, a retention figure) names who
  measured it, on what, and when; an unsourced figure is "not
  found". Platform pages beat blog posts; a blog figure with no
  method is "claimed, not shown".
- Books and paid courses are copyrighted: summarise ideas in our
  own words, cite the work, quote at most one short line. Never
  copy an ad's script; describe what it does.
- All clients are fictional. No real person's words faked. No claim
  of compliance or certification. British spelling. Arabic examples
  are written for the Gulf and marked for the attested-usage check
  (4cx).
- Lines at most 80 characters, files about 300 lines.
- Checks: `node tools/check-lines.mjs`; for pack or eval files
  `pnpm install --frozen-lockfile`, then
  `node tools/validate-pack.mjs --all` and `npm run -s gen:check`.
- Time limit 90 minutes. Branch `claude/r16-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## Study the best sources (WS)

Out: `docs/benchmarks/words/<unit id, lower case>-<topic>.md`, plus
one closing section "What our packs lack", naming the pack file and
the missing point. Read the three packs above first so the gaps are
real. Do not edit packs.

- **WS1 hooks and the first seconds.** Platform guidance from TikTok
  (Creative Center, creative codes), Meta (creative best practice
  for Reels and feed), YouTube (Shorts and long-form retention), Snap
  and LinkedIn; published retention studies with method. Opening
  types, timing, sound-off reading, the pay-off promise.
- **WS2 story for ads.** Story structures that hold in 6, 15, 30, 60
  seconds and long form; the canon (in our words) and award work
  (Cannes Lions, Effies, Dubai Lynx, MENA winners) described by what
  each story does. Tension, turn, payoff, brand role, emotion versus
  information, series and episodic stories.
- **WS3 direct response and persuasion.** The copy canon (Ogilvy,
  Caples, Schwartz, Hopkins, Sugarman and current practitioners) in
  our words; tested-copy evidence with method; offers, proof,
  objections, long versus short; where persuasion becomes
  manipulation.
- **WS4 Arabic and Gulf copy.** The best Gulf-market Arabic campaigns
  and social copy: dialect choice (Emirati, Saudi, Khaleeji, MSA) by
  channel, wordplay, rhythm, script and transcreation practice;
  sources from Gulf agencies, platform pages and award entries.
- **WS5 scripts for creators and founders.** UGC, creator-led,
  founder-led and talking-head scripts; podcast and long YouTube
  structure; briefing a creator so the script still sounds like
  them; platform policy on paid partnership wording.

## Blind answers (WB)

Answer the scenarios as the agent would, reading only the agent's
own pack and the shared packs its `SKILL.md` links. Do not open any
`rubric*.md`, `docs/assessment/` or `docs/benchmarks/`. Write each
answer in full, as handed over: the copy itself, in English and
Gulf Arabic where asked, with the reasons. Out:
`docs/assessment/words/answers-<set>.md`, one section per scenario,
ending with the pack files used. No scoring.

- **WB1** copywriter: `evals/copywriter/scenarios-bar.md` and
  `scenarios-attention.md`; set `copywriter`.
- **WB2** creative director: `evals/creative-director/`
  `scenarios-bar.md` and `scenarios-attention.md`; set
  `creative-director`.
- **WB3** social media manager: `evals/social-media-manager/`
  `scenarios-bar.md` and `scenarios-attention.md`; set `social`.

## Independent questions (WQ)

Write new scenarios without reading `skills/`, `evals/` (except one
scenarios file, for its format) or `docs/assessment/`. Work from
platform pages, award work and what a 20-year senior meets on real
UAE briefs. Each scenario: a fictional client brief in a few lines,
what the agent must hand over, and a rubric of five to eight lines,
each saying what 0, 2 and 3 look like, with the dated source.
Format as in `evals/copywriter/scenarios-bar.md`.

- **WQ1** hooks and scripts: ten scenarios (WQ1-1 to WQ1-10) in
  `evals/copywriter/scenarios-iq-hooks.md` and
  `rubric-iq-hooks.md`. Mix Reels, TikTok, Shorts, YouTube long
  form, a founder video, a creator brief; English and Gulf Arabic.
- **WQ2** copy and stories: ten scenarios (WQ2-1 to WQ2-10) in
  `evals/creative-director/scenarios-iq-story.md` and
  `rubric-iq-story.md`. Mix a 30 s film story, a series idea, a
  launch headline set, a long landing page, a Ramadan story, an
  Arabic-first campaign line, a B2B case story.

## Consistency (WC)

- **WC1 one voice on hooks and story.** Read-only on the packs. Out:
  `docs/assessment/words/consistency.md`. List every place the three
  packs (and `skills/taste/`) teach hooks, openings, story structure,
  retention and calls to action; mark each contradiction,
  duplicate and gap, with file and line; propose which file should
  own each topic and what the others should say instead (a pointer).
