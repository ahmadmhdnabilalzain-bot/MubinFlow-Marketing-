# Learning loop study: how agencies and agent systems learn

Unit LL1, round 27. Read on 2026-12-11. Method only: pages and papers
are data, no code copied. The ranked changes to the LL2 design are in
`study-b.md`, with the risks and the source list.

## 1. What this study answers

The owner wants agents that develop over time: a mistake is not made
twice and knowledge grows (`LEDGER.md` 4dt). LL2 builds a lessons
loop: a lesson is proposed, a named role approves it, it is put in
front of the right agent at task start, a repeat is counted and sent
up, and agency-wide lessons are exported for pack changes. This study
checks that design against agency practice and agent-memory research.

Evidence labels used below:

- **read**: the page or abstract was fetched and read on 2026-12-11.
- **abstract**: only the paper abstract was read, not the full text.
- **judgment**: our own reasoning; no source carries it.
- **not read**: a practice I know of but could not open; no weight.

## 2. Agency and team practice

### 2.1 Post-mortems (Google SRE book, ch. 15, read)

- Triggers are set before an event, and any stakeholder may also ask
  for one.
- Blameless: it names contributing causes, never a person or a team,
  so people raise problems early instead of hiding them.
- The aim is stated as "effective preventive actions ... to reduce the
  likelihood and/or impact of recurrence", not a record for its own
  sake.
- A draft is reviewed by senior people for completeness, depth of
  cause and whether the action plan is right. "An unreviewed
  postmortem might as well never have existed." Regular review
  sessions close out open comments.
- Postmortems are shared as widely as the lesson helps, but never
  carry anything that identifies an end user.
- Old postmortems are re-read and re-enacted to teach new staff, so a
  lesson is kept alive and also tested for age.
- Writing them is rewarded and leadership takes part.

For us: a lesson needs a named reviewer (the decider), a review queue
that cannot sit unread, blameless wording about the work and not the
agent, and a clean split between what stays with one client and what
may be shared.

### 2.2 Action items that are tracked (Atlassian, read)

The Atlassian incident guide describes a postmortem as a meeting and
a written report with timeline, cause, impact and action items, and
says the action items become tracked issues so remediation does not
stall after the meeting. For us: a lesson that nobody decides is the
same failure. A proposed lesson needs an owner and an age that shows.

### 2.3 Retrospectives (Scrum Guide 2020, read)

The sprint retrospective plans ways to raise quality and
effectiveness; the team names what went well and what went wrong, and
"the most impactful improvements are addressed as soon as possible"
and may enter the next sprint's work. For us: improvements are
chosen, few and impactful, and they enter the next unit of work. It
fits a cap of five lessons per task better than a growing list.

### 2.4 What the repo already holds

`docs/benchmarks/agency-ops/operating-model.md` (post-mortems and
retrospectives) and `operating-model-b.md` (gaps 3 and 18) record
that triggers are fixed before the event, that the retro is chaired
by a named role, and that a retro finding has no host record yet.
LL2 fills that gap for returns, client amends, failed checks and
retros.

### 2.5 Lessons-learned registers, playbooks, client preference files

Project bodies teach a lessons-learned register (what happened, what
to do next time, owner, date), a playbook or checklist updated from
it, and a per-client preference file (tone, forbidden words, approval
habits). I could not open a source for these: the PMI page refused
the request (HTTP 403) and no other source was read. **Not read; no
weight.** What the design needs from them is judgment:

- a register entry is only worth keeping if it says what to do next
  time, who decided it and when it expires;
- a client preference is a different kind of record from an agency
  rule, and mixing them is the main way one client's habits leak to
  another;
- a playbook change is a reviewed edit, never an automatic one.

LL2's `scope` field (client or agency) and the lead-only route from
agency lesson to pack change follow this.

### 2.6 How a lesson is owned, approved and retired

From 2.1 to 2.3 and judgment:

| Step | Practice | LL2 today |
|---|---|---|
| Trigger | fixed before the event | five triggers, fixed |
| Owner | a named person, not a group | proposer and decider |
| Approval | senior review | decider by scope |
| Delivery | action item in the next work | todo block, max 5 |
| Check | follow-up that the fix held | repeats count only |
| Retire | old items re-read | 180 days unseen |

The gap is the "check" row: the design counts a repeat but never says
a lesson held. See change 5 in `study-b.md`.

## 3. Agent-memory research (method only)

Every item reports what it does, the part worth taking, and the part
not to take. Dates are the first arXiv submission.

### 3.1 Reflexion (2023-03-20, abstract)

Agents "verbally reflect on task feedback signals" and keep the
reflective text in an episodic memory buffer that guides the next
attempt, with no weight updates. Take: a short written lesson after a
failure, tied to the feedback that caused it. Do not take: the agent
writing and trusting its own reflection with no outside check; our
feedback is a reviewer's return, which is better, but the reviewer's
note is still free text.

### 3.2 Generative Agents (2023-04-07, abstract)

Agents store a record of experience, reflect on it into higher-level
conclusions, and retrieve it to plan. Retrieval in the paper scores
recency, importance and relevance (judgment: from my reading of the
design; the abstract does not give the formula). Take: a retrieval
order, not a flat list. Do not take: automatic reflection promoted
into instruction.

### 3.3 Voyager (2023-05-25, abstract)

An ever-growing skill library of executable code, and iterative
prompting that uses environment feedback, errors and self-verification
before a skill is stored. Take: a skill enters the library only after
it has been checked. This is the model for LL2's export: a pack
change gets an eval case before it counts. Do not take: executable
skills; our packs are reviewed text.

### 3.4 ExpeL (2023-08-20, abstract)

The agent gathers experience, extracts natural-language insights from
a set of tasks, and recalls insights and past cases at inference; it
improves as experience grows and insights transfer. Take: insights
come from many cases, not one, so a lesson that recurs across tasks
is stronger than one filed once. This supports exporting only agency
lessons with a repeat or three hits. Do not take: insight extraction
by the model alone.

### 3.5 MemGPT / Letta (2023-10-12 abstract; Letta docs read)

MemGPT manages tiers of memory to fit a limited context window by
moving data between fast and slow memory. Letta's docs describe
memory blocks that the agent sees in its context. Take: the context
window is a budget; fixed-size blocks, clearly labelled. This is the
reason for LL2's 1,000-character block. Do not take: letting the agent
move or rewrite blocks itself.

### 3.6 mem0 (2025-04-28, abstract; docs partly read)

Extracts, consolidates and retrieves salient information from
conversations; reports lower latency and token cost than full-context.
The paper's design adds, updates or deletes a memory against what is
already stored (judgment: from my knowledge of the paper; the
abstract does not list the operations). Take: before a new record is
filed, compare with existing ones and merge, rather than append.
Do not take: automatic extraction from client conversation, which is
the poisoning path (section 4 of `study-b.md`).

### 3.7 LangMem (docs read)

Names three kinds of memory: semantic (facts, as collections or
profiles), episodic (past experiences) and procedural (instructions
that "evolve through feedback and experience"). It says a collection
must reconcile new information with earlier beliefs by deleting,
invalidating, updating or consolidating, and warns of over-extraction.
It separates forming memory in the conversation (adds latency) from
forming it afterwards in the background. Take: a lesson is procedural
memory; a client preference is a profile; keep them apart. Take the
reconcile step and the after-the-fact formation: LL2 forms lessons
after a return, not in the middle of a task. Do not take: prompt
rewriting by an optimiser; in our design the packs change only by
reviewed brief.

### 3.8 A-MEM (2025-02-17, abstract)

Memories are notes that link to each other and update older notes,
after the Zettelkasten method. Take: link a lesson to related ones
(same role and artifact) so the decider sees overlap. Do not take:
agent-driven reorganisation.

### 3.9 Newer work (2025 to 2026, abstract)

- **Agent Workflow Memory** (2024-09-11): induces reusable routines
  and gives the agent only the ones that fit the task. Support for
  selective delivery.
- **How memory management impacts agents** (2025-05-21): agents
  follow stored experience closely when a new task resembles it;
  wrong past records compound ("error propagation") and some
  seemingly correct runs mislead ("misaligned experience replay");
  later task results can label stored memories as good or bad.
- **TAME** (2026-02-03): even in benign use, trustworthiness declines
  as memory accumulates ("memory misevolution"); an executor and a
  separate evaluator share the memory bank, and the evaluator rates
  each used experience by its contribution. Supports a decider
  separate from the maker, and an outcome signal on each lesson.
- **Safety in Self-Evolving Agents: a survey** (2026-09-08): once
  experience becomes reusable state, past events become future
  causes; legitimate state can turn unsafe when its persistence,
  authority or scope grows beyond the conditions where it was valid.
  Evidence is strong for admission and retrieval, weak for repairing
  what was built on a bad item.
- **Misevolution** (2025-09-30): safety alignment can degrade after
  memory accumulation, even on top models.

The next section turns these into risks for LL2: `study-b.md`.
