ROLE: WORKER

Lean rules: `docs/briefs/attachments/lean-rules.md`; read it first.

# W-RESULT-LESSONS: results teach the agents (LEDGER 4wl)

Goal: what the client's results show (which formats, hooks, lengths,
times and topics win or lose) becomes lessons the agents use, through
the lessons loop that already exists. No second loop.

Read first: packages/marketing/src/marketing/services/lesson-store.ts,
lesson-match.ts, lesson-concept.ts (rejected concepts already become
lesson candidates, 4lb), tools/lessons-export.mjs (agency candidates
with client data dropped), tools/lib/social-winners.mjs (ranks
earlier posts with a minimum-impressions guard and names winning
traits), and the client record built by W-CLIENT-MEMORY.

Build:

1. From results to lessons: after each reporting period, each trait
   that wins or loses for a client, with at least a named number of
   posts and impressions behind it and a named lift against the
   client's own median, is proposed as a client-scope lesson with the
   figures as quoted evidence. Decided by the named role through the
   existing `lesson_decide`. Traits that stop holding are retired.
2. Matching: a client's lessons reach only that client's tasks (as the
   store already keeps); maker and reviewer read the same lessons
   (4vc).
3. Across clients: a trait that holds for at least three clients in
   the same sector and channel is exported by lessons-export as an
   agency candidate, without client names, ids, copy or figures (only
   the trait, the sector, the channel, the count of clients and the
   median lift band). The lead turns candidates into pack changes
   through `node tools/pool.mjs ingest`; nothing writes packs on its
   own.
4. Guards: no lesson from fewer posts than the minimum; a lesson that
   contradicts a pack rule or an owner rule is refused in words;
   seasonal periods (Ramadan, Eid, summer, National Day) are marked
   so a seasonal win is not taught as a general one.

Rules: free; no paid calls, no real orders; labelled invented
fixtures; no client data in this repository; UAE only. Lines at most
80 characters, files under about 300 lines, functions under about
30. British spelling.

Done when: tests show a winning trait proposed, a thin one refused,
a retired one dropped, a cross-client candidate exported without
client data, a contradicting lesson refused, a seasonal win marked;
a dry run over three labelled fixture clients and two periods is
filed in docs/verification/result-lessons.txt.

Checks: the new tests, the lesson tests in packages/marketing,
`node --test tools/lessons-export.test.mjs
tools/social-winners*.test.mjs`, `node tools/check-lines.mjs`.

Branch `claude/w-result-lessons`; start from the integration branch
after W-CLIENT-MEMORY is merged; push there only; no pull request.
Time limit 120 minutes. Report: files, tests, the dry run.
