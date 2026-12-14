# Playbook: build a UAE culture map for a client

Verified: 2026-12-13

Trigger: a new client, a campaign brief with an unclear audience, or
a quarterly refresh. Output: a two-page culture map the other
agents can use.

Decision rule: ship the map only when every line has a source tag or
a [judgment] tag and the quality gate passes.

## Steps

1. Brief to question (30 minutes). Write the one question the map
   answers, for example "which two groups should the spring launch
   speak to, and in what register".
2. Subcultures and geography (2 hours). Use
   [uae-subcultures](uae-subcultures.md); pick up to three groups
   and one emirate layer.
3. Generation and life stage (1 hour). Use [generations](generations.md);
   mark which claims come from sources and which are hypotheses.
4. Codes (1 hour). Use [cultural-codes](cultural-codes.md); list five
   codes with carrier and break; run the authenticity test on any
   code the idea borrows.
5. Calendar (1 hour). Use [event-moments](event-moments.md); build
   the strip with the four stages.
6. Trends (1 hour). Use [consumer-trends-uae](consumer-trends-uae.md);
   verdict per trend.
7. Gulf read (before hand-off). Send every Arabic line and every
   heritage reference to the gulf-reader.
8. Hand-in: the template below, to the strategist and the
   creative director.

## Hand-in template

- Question
- Groups: place, insider word, never-forgiven act
- Life stage and language mix
- Codes: rule, carrier, break, test score
- Calendar strip: date source, stage, slot
- Trends: claim, source, date, base, verdict
- Open questions and what would change the map

## Quality gate

All must hold: one question; at most three groups; every code
scored; every date has a source; no generation or nationality claim
without a base; Arabic read by the gulf-reader; no claim of
compliance. Check the claims with
`node skills/trend-analyst/scripts/check-culture-claims.mjs map.json`.

Own run on 2026-12-13: the script flagged a sweeping claim ("All
Emiratis ...") in a two-claim test file and passed the sourced one.
Not run: any paid listening or survey tool (needs the owner).

## Failure modes

A map that describes "the UAE"; a list of trends with no verdict;
heritage used as decoration; dates copied from last year.

## Choosing

- Full map: new client or new category. Misfit: a one-off post.
- Short map (groups and calendar only): a monthly refresh.
- No map, reactive scan: a brand whose whole offer is speed.
- Why not buy a report first: it answers a question nobody wrote.
