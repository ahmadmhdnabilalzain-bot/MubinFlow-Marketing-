ROLE: WORKER

# W-ADS-ROI: the ads report's return, and the human-call rows (4wz)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Standards: docs/standards/judge-standards.md.

The 14 `social-campaigns.*.after-sale` rows in
org/rival-gaps/social-campaigns.json say: "Report has no ROI or
attribution; no human call." The owner rules (LEDGER 4wz): "Yea
exclude human call." Rival monthly review calls are not offered; the
client has the live dashboard and the written monthly report.

Do:
1. Read packages/worker-service/src/ads-report.ts and ads-roi.ts and
   packages/attribution. Say exactly what the client's monthly ads
   report shows today about return on spend (sales, enquiries, cost
   per result, return per dirham) and whether attribution is used.
2. Build what is missing so the report shows, per platform, cost per
   result and, where the client's own records give sales or enquiry
   values, return on spend; and, where there are journeys with more
   than one platform, each platform's share from packages/attribution
   (Markov removal effect, with Shapley beside it when 14 channels or
   fewer). It claims no cause (contribution only, as the package
   says); no figure is invented when data is missing: say "not
   recorded". Plain client words, English and Arabic lines as the
   report already does.
3. tools/lib/rival-gaps.mjs: add `EXCEPTIONS_4WZ = ['human-calls']`
   with a 4wz quote, accepted only with ledger '4wz' in
   social-campaigns, with a planted test in tools/rival-gaps.test.mjs
   (follow how EXCEPTIONS_4WY is done).
4. The 14 rows: when the report part is built and proved, set each to
   exception {ledger:'4wz', kind:'human-calls', why:<one line naming
   the report proof>} and drop needs/needsNote. If the report part is
   not done, leave them open with an exact needsNote.
5. A live proof today: run the monthly report job on a realistic UAE
   order with recorded platform figures (no live account), file the
   output at docs/verification/w-ads-roi.txt. Re-run
   `node tools/rival-gaps-index.mjs`.

Checks: vitest for worker-service and attribution, tsc --noEmit for
them, node --test tools/rival-gaps*.test.mjs, check-lines,
`node tools/pool.mjs ingest-check`. No Anthropic API key (4us). UAE
only. British spelling. No claim of compliance. Time limit 120
minutes. Never LEDGER.md, HANDOVER.md, docs/briefs. No sub-sessions;
contact nobody. Merge origin/claude/magical-wright-yhgtbn before you
start and before you push. Branch claude/w-ads-roi; push there only;
no pull request. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with
send_message: what the report showed before, what it shows now,
tests, proof path, rows changed.
