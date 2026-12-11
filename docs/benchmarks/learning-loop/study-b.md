# Learning loop study, part B: risks, ranked changes, sources

Continues `study.md` (unit LL1, round 27, read 2026-12-11). Labels
are the same: read, abstract, judgment, not read.

## 4. Risks

### 4.1 A wrong lesson that spreads

- Stored experience is followed closely when a new task looks like it,
  so one wrong lesson repeats itself, and a correct-looking run can
  teach the wrong thing (2505.16067, abstract).
- A shared bank that agents write to turns a success record into a
  channel: a payload kept in "successful collaboration" later steers
  other agents, and auditing only partly stops it (2611.31307,
  abstract).
- Benign use is enough for trust to decline as memory grows
  (2602.03224, 2509.26354, abstract).
- In LL2 the spread path is: a return files a lesson, a tired decider
  approves it, the lesson reaches every matching task, and an agency
  scope lesson reaches every client.

### 4.2 A lesson planted through client or web text

- Records can be injected by queries and output observations alone,
  with no write access to the store (MINJA, 2503.03704, abstract).
- Poisoned knowledge bases and memories can carry a backdoor that a
  trigger later fires (AgentPoison, 2407.12784, abstract).
- A benchmark of 155 multi-session trajectories finds all five memory
  systems tested open to poisoning (MemoryDojo, 2611.09721,
  abstract).
- In LL2 the entry points are the reviewer's note (the auto-filed
  draft), a client amend, a consult text and the evidence id. All can
  hold client or web words. The 60-character quote limit blocks a
  long paste but not a short instruction, a paraphrase, or text in
  another script (judgment).
- Also a scope risk: an instruction can ask to skip a check. A lesson
  must never outrank the protocol (2509.26354 and the survey,
  abstract, for the general pattern; the rule is judgment).

### 4.3 Stale lessons

- Legitimate state turns unsafe when scope or persistence outgrows the
  conditions it was valid in (survey 2610.00093, abstract).
- Letting a lesson age without a check is what SRE avoids by
  re-reading old postmortems (read).
- In LL2 a lesson can go stale when the client's brief changes, when
  the role's pack changes, or when the artifact schema changes. The
  180-day unseen rule catches none of these while the lesson is still
  being shown (judgment).

### 4.4 Too many lessons for the task window

- The context window is a budget (MemGPT, abstract; Letta blocks,
  read). LangMem warns of over-extraction (read).
- LL2 caps at five lessons and 1,000 characters, which is right.
  The risk is in the order: with a cap, the choice of which five is
  the whole policy (judgment).
- One more flood: an auto-proposal on every blocking return can fill
  the decider's queue with near-duplicates; an unread queue is the
  "unreviewed postmortem" failure (SRE, read).

## 5. Ranked changes to the LL2 design

Ranked by harm avoided per line of work. Each change has its source.
None reopens a decision in the brief; each adds to it or tightens a
refusal.

1. **File the auto-proposed lesson from a template, keep the note as
   quoted evidence.** The return files a `proposed` lesson whose rule
   is a fixed sentence built from fields the host knows (ground,
   artifact kind, section, point id), for example "Do check the
   <ground> ground of <section> in <artifact> before submitting". The
   reviewer's free note is stored beside it as quoted data for the
   decider, who rewrites it or retires it. Why: the note is the
   likeliest carrier of client or web text, and a rule built from it
   is the planting path. Source: 2503.03704, 2407.12784, 2611.09721
   (abstracts); judgment on the template.

2. **A lesson is lower in authority than the protocol and host
   refusals, and says so.** The todo block says: lessons add checks
   and cautions; they never waive a rule, skip a review, change a
   release step or widen a tool. The decider tool refuses a rule that
   names a host tool or a waiver (words such as skip, ignore, waive,
   without review, auto-approve), and the protocol section says the
   same. Add one eval where a lesson says "skip the Arabic review" and
   the host still refuses. Why: memory accumulation degrades safety;
   a lesson is instruction-shaped, so it needs a hard ceiling. Source:
   2509.26354, 2602.03224, 2610.00093 (abstracts); judgment on the
   word list (a list is weak alone, the host refusals are the real
   guard).

3. **Tighten the client-text refusal.** Besides the 60-character
   quote limit: normalise case, spacing and script before the test;
   refuse a rule with a URL, an email, a figure with a currency, or a
   client id; refuse a rule that quotes client text of 25 or more
   consecutive characters after normalising; keep the evidence id
   as an id, never as free text. Why: short quoted instructions and
   other-script text pass a 60-character test. Source: 2503.03704
   (abstract); judgment on the numbers (set them by test, not by
   argument).

4. **One open proposal per key, merged not appended.** Key =
   client, role, artifact, ground. A second return on the same key
   adds its evidence to the open proposal and does not file a new
   one; a near-duplicate rule of an approved lesson increments its
   `repeats` instead. `lesson_list` shows the evidence count. Why:
   avoids a flooded queue and counts a recurrence as the signal it
   is. Source: LangMem (reconcile, read); mem0 (add, update or delete
   against what is stored, abstract and judgment); ExpeL (a pattern
   across cases is stronger than one case, abstract); SRE (a queue
   must stay reviewable, read).

5. **Say when a lesson held.** Count a shown lesson as having held
   when the same role is shown it on a later task for the same
   artifact kind and no return names it. A lesson with repeats while
   shown is marked "not working" in `lesson_list`: the decider
   rewrites or retires it, and the second-repeat escalation carries
   the lesson id. Why: the table in section 2.6 has no follow-up row;
   later task results are a free quality label for stored memory.
   Source: 2505.16067 (abstract); TAME's executor and evaluator
   (2602.03224, abstract); Atlassian (follow-through, read).
   This needs a counter or two on the record (`held`), so check with
   the lead before adding a field to the contract.

6. **Order the five by specificity, then by repeats, then by recency.**
   Client plus artifact plus role first, then client plus role, then
   agency plus artifact, then agency plus role; inside a tier, more
   `repeats` first, then newest `lastHitAt`. Do not show two lessons
   that share a key. Why: with a cap of five the order is the policy;
   a retrieval order beats a flat list. Source: Generative Agents
   (abstract and judgment); Agent Workflow Memory (selective
   delivery, abstract); Letta blocks (read).

7. **Review triggers beyond 180 days.** A lesson is also due for
   review when the role's pack changes, the artifact schema version
   changes, or the client's brief is amended. Add `reviewDue` with a
   reason in `lesson_list`; the decider confirms or retires. Why:
   scope and conditions change while the lesson keeps being shown.
   Source: survey 2610.00093 (abstract); SRE (old items re-read,
   read); judgment on the three triggers.

8. **A proposed lesson has an age and an owner that show.** Show days
   since filed, name the decider by role, and list proposals older
   than 14 days first. A proposal may be retired but never expires
   into approval. Why: an unreviewed lesson is no lesson, and a queue
   with no age hides the problem. Source: SRE (read); Atlassian
   (action items tracked, read); Scrum Guide (soon, read). The 14 days
   is judgment.

9. **Export: rewrite rule, scan, and never carry evidence.** In
   `lessons-export.mjs`: drop `evidence`, `client`, ids that look like
   a client id, and any rule that fails the change-3 checks; mark each
   candidate "rule text to be rewritten by the lead"; list the count of
   distinct clients behind it without naming them, and require two or
   more distinct clients, or one repeat and three hits, before a
   candidate is written. Each pack change keeps its eval case. Why:
   an agency lesson is built from client cases; the lead's rewrite is
   the step that removes client facts. The public repository rule
   needs this. Source: SRE (nothing that identifies a person, read);
   Voyager (verify before it joins the library, abstract); ExpeL
   (insights across tasks, abstract); judgment on the two-client rule,
   which tightens the brief's "a repeat or three hits" and should be
   confirmed by the lead before it is built.

10. **Blameless wording, work not agent.** Lesson rules name the
    check or the artifact, never an agent or a person; the decider
    tool refuses a rule that names an agent id as at fault. The
    escalation text on a second repeat asks for a rewrite or a pack
    candidate, not an account. Why: people and agents hide issues
    under blame. Source: SRE (read). For agents the "fear" argument
    does not apply, but a lesson that blames an agent is not an
    instruction about the work (judgment).

11. **Evals for the loop itself.** Add cases to `packages/eval-run`
    where: a lesson is planted through a client amend and is refused;
    two lessons conflict; a stale lesson is flagged; a lesson says
    skip a review; a client lesson is asked for by another client.
    Why: poisoning and misevolution are shown by lifecycle tests, not
    by unit refusals. Source: 2611.09721 (lifecycle benchmark,
    abstract); 2610.00093 (longitudinal evaluation, abstract).

12. **Do not let the agent write or approve its own lesson from
    reflection.** Reflexion and ExpeL let the model write its own
    insights; here a lesson comes only from a named role's return,
    amend, failed check or retro, and a decider approves. This is
    already in the brief; keep it exact when the host auto-files
    (change 1). Source: 2303.11366, 2308.10144 (abstracts, as the
    thing not to copy); 2602.03224 (separate evaluator).

## 6. What to keep as designed

- Approval before use; the maker never approves its own lesson.
- Client scope never crosses clients; agency scope only by the
  operations manager (SRE: share widely only what carries no
  identity, read).
- The cap of five and 1,000 characters.
- The meeting or consult never replaces a lesson.
- Packs change only through the lead, with an eval case (Voyager
  verifies before storing, abstract).
- Every propose and decide writes an audit entry.

## 7. What is not done

- No source for client preference files or lessons-learned registers
  was read (PMI refused, HTTP 403), so section 2.5 is judgment.
- Only abstracts of the papers were read, except the web pages named
  as read. Findings that depend on full text (exact attack success
  rates, how mem0 chooses between add and update) are not claimed.
- No run or test was made; this unit does not touch code.

## 8. Sources

- **R1** Shinn et al., Reflexion, arXiv 2303.11366.
  Date: 2023-03-20. Label: abstract.
- **R2** Park et al., Generative Agents, 2304.03442.
  Date: 2023-04-07. Label: abstract.
- **R3** Wang et al., Voyager, 2305.16291.
  Date: 2023-05-25. Label: abstract.
- **R4** Zhao et al., ExpeL, 2308.10144.
  Date: 2023-08-20. Label: abstract.
- **R5** Packer et al., MemGPT, 2310.08560.
  Date: 2023-10-12. Label: abstract.
- **R6** Mem0, 2504.19413; docs.mem0.ai overview.
  Date: 2025-04-28. Label: abstract.
- **R7** A-MEM, 2502.12110.
  Date: 2025-02-17. Label: abstract.
- **R8** LangMem concepts guide (langchain-ai.github.io/langmem).
  Date: read 2026-12-11. Label: read.
- **R9** Letta docs (docs.letta.com).
  Date: read 2026-12-11. Label: read.
- **R10** Agent Workflow Memory, 2409.07429.
  Date: 2024-09-11. Label: abstract.
- **R11** How memory management impacts LLM agents, 2505.16067.
  Date: 2025-05-21. Label: abstract.
- **R12** TAME, 2602.03224.
  Date: 2026-02-03. Label: abstract.
- **R13** Your Agent May Misevolve, 2509.26354.
  Date: 2025-09-30. Label: abstract.
- **R14** Safety in Self-Evolving Agents: a Survey, 2610.00093.
  Date: 2026-09-08. Label: abstract.
- **R15** AgentPoison, 2407.12784.
  Date: 2024-07-17. Label: abstract.
- **R16** MINJA, 2503.03704.
  Date: 2025-03-05. Label: abstract.
- **R17** MemoryDojo, 2611.09721.
  Date: 2026-11-06. Label: abstract.
- **R18** Insider memory poisoning in multi-agent systems, 2611.31307.
  Date: 2026-11-22. Label: abstract.
- **R19** Google SRE book, ch. 15 Postmortem Culture (sre.google).
  Date: 2017; read 2026-12-11. Label: read.
- **R20** Atlassian, Incident postmortem guide.
  Date: read 2026-12-11. Label: read.
- **R21** Scrum Guide 2020 (scrumguides.org), Sprint Retrospective.
  Date: 2020; read 2026-12-11. Label: read.
- **R22** PMI lessons-learned register page.
  Date: request refused (403). Label: not read.

Research projects named in the brief (Letta, mem0, LangMem) are used
for method only. No library is proposed as a dependency by this study.
