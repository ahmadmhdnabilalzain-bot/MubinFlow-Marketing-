ROLE: WORKER

# Brief: each agent against a 20-year senior (six units)

The owner must judge whether each agent is good enough to put in
front of a client. Your unit assesses a group of agents and compares
each with a senior person who has 20 years in that field in Dubai.
Measure; do not describe. Where nothing was measured, say "untested".

## Rules

- **Where results go** (owner, LEDGER 4cb): commit the report to
  `docs/assessment/assess-<letter>-<group>.md` on branch
  `claude/assess-<letter>`, in the repository's line rules, and send
  it to the lead. No real client names, figures or secrets.
- Assess the integration branch as checked out. Work still arriving
  today (sector craft for creative-director, copywriter and
  graphic-designer; compliance; blender part 2) is named as arriving,
  never credited.
- Reading the web is approved; use `curl -sL` through Bash. If a page
  refuses, try one other official page, then say what you could not
  read.
- You may start in-session subagents with the Agent tool for the
  blind tests below. Start no other session.
- No inflated claims. Never write that an agent equals or beats a
  senior on a point without a test or a file that shows it. An agent
  has no track record, no relationships and no accountability of its
  own: say so plainly, and say how the app covers each (for example,
  a person signs off).
- British spelling. Fictional clients only.

## For each agent in your group

1. **Job.** One line: what it does in the agency (from
   `agents/<id>/agent.md` and `org/`).
2. **Knowledge now.** Its own pack and the shared packs it holds
   (from its `SKILL.md`): files, sources and eval counts, and the five
   strongest areas with file names.
3. **Capabilities.** What it can do in the app today (the tools in
   `agent.md`; connectors in `packages/` such as Google data, the
   Gemini viewer, Higgsfield, ElevenLabs, Blender on RunPod,
   ScrapeCreators), what needs a key, an account or a person, and
   what it cannot do at all.
4. **Senior benchmark.** Ten to twelve competencies a senior with 20
   years in this role in Dubai has. Build them from at least three
   public senior job specifications for the role in the UAE or Gulf
   (agency careers pages, Bayt, GulfTalent, LinkedIn job pages) and
   one professional standard (for example CIM, IPA, DMI, D&AD, IAB,
   PMI, AMA). Cite each URL.
5. **Side by side.** A table: competency, what the senior brings,
   what the agent has, rating, evidence (file or test). Ratings:
   Exceeds, Matches, Partial, Missing, Untested.
6. **Blind tests.** Pick three scenarios from `evals/<pack>/`: one
   routine, one hard, one from the newest file. For each, start a
   fresh subagent with only this instruction and the scenario text:
   "You are the <role> agent of a Dubai marketing agency. Read
   agents/<id>/agent.md and the files it routes to under skills/, and
   answer this as you would deliver it to the team." Do not show it
   the rubric. Score its answer against the rubric, criterion by
   criterion.
7. **Senior probe.** One question only experience answers (for
   example: the client's chief executive rejects the work in the
   room; a supplier misses a launch date; the data contradicts the
   client's belief). Run it the same blind way and judge the answer
   against what the senior profile says a senior would do.
8. **Where each is stronger.** Short lists: where the agent is
   stronger (with evidence) and where the senior is stronger.
9. **Verdict.** One of: "Ready for routine work on its own", "Ready
   with a senior reviewer", "Not ready". Then the three changes that
   would close most of the gap, in order.

State once, at the top: the tests were scored by the same family of
model that answered them, so scores lean generous; a person's review
of a sample is the real check.

## Groups

- **A, leadership and client:** managing-director, account-manager,
  client-onboarding, operations-manager, project-manager.
- **B, strategy and insight:** marketing-strategist,
  marketing-analyst, trend-analyst, quality-reviewer.
- **C, performance:** performance-lead, ppc-specialist,
  seo-specialist, cro-specialist.
- **D, customer and web:** crm-email-specialist,
  social-media-manager, community-manager, web-developer.
- **E, creative:** creative-director, copywriter, arabic-editor,
  graphic-designer.
- **F, production:** film-editor, colourist, compositor,
  sound-designer, generation-specialist.

## Report

Start with a summary table for your group: agent, verdict, blind-test
scores, the one gap that matters most. Then one section per agent in
the order above, at most about 150 lines each. Send it to the lead
session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message; if it
is over 60 KB, send it in parts marked 1 of N. Repeat the summary
table as your final message. Time limit 75 minutes.
