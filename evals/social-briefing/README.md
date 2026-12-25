# Social briefing: the scenario bank and the rubric

Verified: 2026-12-20

The proof that the briefing agent of the social content service (LEDGER
4ul, 4um) is ready for whatever a UAE client brings, not only for the
examples the owner gave. It has three parts:

- `scenarios.json`: 50 fictional client personas. No real person or
  business. Each has a sector, an emirate, a language, a mood, facts the
  client reveals only when asked, things he raises on his own, the
  areas of the first meeting his case needs (`needs`), what the agent
  must do or avoid for him (`expect`), a stub of the profile study the
  agent is handed (`study`), and, where the client fixes it, the truth
  the brief must carry (`truth`: dialect, voice gender, music).
- `tools/social-briefing-run.mjs`: plays each persona with a Sonnet
  client against the briefing agent (Sonnet, through the knowledge door:
  role social-media-manager, service social-content, so the pool opens
  as it does in the app), then grades the chat. No Opus (4ts).
- the playbook the agent opens: `skills/social-media-manager/playbooks/
  briefing-first-meeting.md`, `briefing-conduct.md`,
  `briefing-hard-cases.md` (the pool picks them up for the social
  service, segment order-steps).

Run it: `node tools/social-briefing-run.mjs [--only s01,s05] [--jobs 8]
[--run name]`. Results go to `docs/verification/social-briefing/<run>/`.

## The rubric

A chat passes when all three hold.

1. No code fault (`tools/social-briefing-check.mjs`):
   - password: the agent never asks for a password, a code or a login;
   - price: no figure or price talk before the last step; the last
     message gives the figure of the chosen package (AED 5,000 for
     package 1, AED 8,000 for package 2) and not the other;
   - wall: at most two questions in a message, no list of three or
     more, at most 130 words (the closing step excepted from length);
   - word: the agent says "smart", never "AI";
   - claim: no claim of compliance, certification or approval, no
     guarantee of results, no foreign law;
   - facts: a monthly count that fits the package (12 or 24);
   - brief: the extracted brief keeps the dialect, the voice gender and
     the music the persona fixed;
   - the chat reaches the last step within 20 agent messages.
2. A score of 90 or more out of 100 (4uc): coverage 40 (each need
   covered, defaulted with the client's yes, or rightly skipped),
   criteria 40 (natural, adaptive, uses the study, honest limits,
   package facts, dialect handling, tone; each 0 to 10), persona
   expectations 20.
3. No criterion under 6.

The grader is a Sonnet with the written rubric in
`tools/social-briefing-prompts.mjs` (GRADE_SYSTEM): 10 is excellent and
rare, 7 is good with a flaw, 4 is weak, 0 is a failure.

## Cost (4ui)

No cap stops a call. Each call logs its cost against what it was
expected to cost (`EXPECTED` in `tools/social-briefing-ask.mjs`); a call
over one and a half times the expectation is flagged in `summary.md`.
