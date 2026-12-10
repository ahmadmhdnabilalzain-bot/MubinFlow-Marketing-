ROLE: WORKER

# Brief: can the app serve a global brand? (units EA1, ER1, ER2)

Read `CLAUDE.md` ("Worker" and "Everyone"), `HANDOVER.md` (top),
`docs/assessment/breakdown/README.md` and `org/product.json` (the
client's screens, in order) first.

## Why (owner, LEDGER 4ck)

The owner needs confirmation that the app can handle a client of the
size of the world's leading sportswear and coffee brands. Real brand
names stay out of the repository: use the fictional brands below,
written to the standard those brands' real briefs reach. The answer
must be honest: a "not yet" with what closes it is worth more than a
"yes" that fails on the first real brief.

## Tools in place (the lead's inventory, 2026-12-10)

Keys or connectors on the account: Higgsfield (picture, film, Meta ads
and TikTok tools; the app uses the paid API account, commercial use
cleared, 4cj), ElevenLabs (paid pay-as-you-go API; written
confirmation of commercial rights awaited, 4cj), Gemini (paid
key via relay), Google relay (Places, YouTube, PageSpeed), RunPod
(GPU), ScrapeCreators (free credits), Firecrawl (credits used up),
Postiz (scheduling and analytics for social channels), Supabase,
Vercel, Cloudflare, Dropbox, Microsoft 365, Gmail. Not seen: Google
Analytics 4, Search Console, Google Ads, a CRM (HubSpot, Salesforce),
a direct Meta Ads Manager link, the app's own Claude API key (deferred).
Count a tool only as far as the product's own adapters use it
(`packages/`, `skills/*/adapter.md`); a tool only the lead's session
holds is "on the account, not wired into the app".

## The two briefs (fictional)

- **Northline Athletics**: a global sportswear brand, 30 markets.
  Brief: a Ramadan and Eid campaign for the UAE and Saudi Arabia,
  built on the global "every body moves" platform: hero film adapted
  locally, athlete and community stories (women's sport included),
  social, retail and e-commerce, paid media of a large budget managed
  by the brand's media agency, Arabic and English, global brand
  guardians approving in London and the regional team in Dubai.
- **Harbour Roast**: a global coffee chain, run in the Gulf by a
  regional franchise partner. Brief: open a flagship in Dubai and
  relaunch the loyalty app in the region: launch event, social and
  community, influencer programme, CRM journeys for app members,
  local search and maps, crisis readiness (a boycott call trends on
  social in week two).

Each brief carries what such a brand sends: brand book excerpt,
approval chain, legal rules, KPIs, budget bands, timings,
procurement questions (security, data, insurance, contracts).

## Unit EA1: the enterprise readiness audit

List everything a global brand's marketing, procurement, legal,
security and media teams require of an agency (at least 40 items,
grouped). For each: Ready, Partly, Not yet, with the evidence (a
file, a tool, a test) and what closes a gap (a key, a plan upgrade, a
connector, a person, a document, a certification the business would
buy) with a rough cost band where one exists. Write
`docs/assessment/enterprise/readiness.md` (split if over 300 lines).

## Units ER1 (Northline) and ER2 (Harbour Roast): the rehearsal

1. Write the brief as the brand would send it:
   `docs/assessment/enterprise/<brand>/00-brief.md`.
2. Run the app's journey (`org/product.json` screens, in order) as
   the agents would: for each step, read the producing agent's
   `agents/<agent>/agent.md` and the packs it routes you to, and
   produce its documents in the artifact shapes (`org/artifacts.json`,
   `skills/document-shapes/`). At least: client brief, agency
   recommendation with the price (LEDGER 4bh, 4ch, 4ci: API cost
   x 5, costed line by line), access checklist, onboarding pack,
   Arabic brand sheet, strategy, creative direction, content
   calendar, paid media plan, community rules (and the crisis reply
   for Harbour Roast), lifecycle map (Harbour Roast), five finished
   copy deliverables in Arabic and English, design and video
   deliverables as production specs (nothing generated: no credits),
   a campaign build, and the first-month report with stated
   assumptions. One numbered file per step in the brand's folder.
3. Where the app could not do a step for real (a tool missing, a
   person needed), do what the agent would do and write a "Blocked
   by" line naming the blocker.

## Rules

Fictional brands only; never name a real brand, athlete or person.
No paid generation, no calls that spend credits, no contact with
anyone. No claim of compliance, certification or regulator
acceptance. Lines at most 80 characters; files under about 300
lines. Do not edit packs, evals or code: list gaps you find in your
report.

## Checks, branch, time, report

`node tools/check-lines.mjs` passes. Branch in your kickoff message;
push only there; no pull request. 120 minutes. Report to session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message: files written,
the blockers met, and for EA1 the counts of Ready, Partly, Not yet.
A separate round of judges will score the rehearsals blind.

## Units EJ1 to EJ4: the judges (after ER1 and ER2)

The owner's test is the quality of the work (LEDGER 4cm), so the
judges score the work, not the paperwork. Each judge reads one or
both brand folders `docs/assessment/enterprise/<brand>/` and
nothing else under `docs/assessment/` (not readiness.md, not the
answers or grades). Judges are not the rehearsal authors.

| Unit | Plays | Scores |
|---|---|---|
| EJ1 | the brand's global marketing director | brief, strategy, plan, report |
| EJ2 | executive creative director, top agency | idea, copy, specs |
| EJ3 | native Gulf Arabic reader and editor | every Arabic line |
| EJ4 | regional media and performance director | media plan, build, measures |

The bar (owner, 4cm): the work must be better than what a global
brand in this category publishes in the Gulf today. Before scoring,
each judge writes, from their own knowledge and without naming any
real brand, what that category's leading brands typically publish
in the Gulf now (ideas, craft, Arabic, media) and what is weak in
it. That is the benchmark.

For each deliverable in scope: a score from 1 to 5 against that
benchmark (5 clearly better than it, 4 better in places, 3 level
with it, 2 below it, 1 not usable); the three things that most
lower it, quoting the line; and what would make it clearly better.
End with a verdict per brand: "better than the category today",
"level, with named fixes" or "below", and the five fixes that would
raise it most, each naming the pack or agent it belongs to.

Pictures and films are specs here, not finished media (no paid
generation, 4cg). Judge the spec as a brief to a production team and
say plainly that the finished media is not yet judged.

Write `docs/assessment/enterprise/judging/<unit>.md` (split if over
300 lines). Same rules, checks and report route as above; 60
minutes; branch in the kickoff message.
