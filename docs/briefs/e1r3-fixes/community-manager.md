ROLE: WORKER

# E1R3 fix: community-manager

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-community-manager.

SKILL.md has no Router heading: its entries are "Start here: task
words that lead to a file", Playbooks and Frameworks. Put each new
entry in "Start here" and name the playbook first where one exists.
Scripts go in `skills/community-manager/scripts/` (new), each with a
`.test.mjs` beside it: plain node, no dependencies; steps say "run it".
Each worked example is an invented UAE client with new figures, the
method applied step by step, and the finished output.

## Fixes

### F1 Cover arithmetic: which hours, the urgent route, the headline

Method. (1) Count the share outside the hours of the list that names
who can be reached (the contact list), against 168, not the hours of
another team; multiply by the weekly events of the class; give whole
events and
write the figure. (2) A regulated or fraud event never waits for a duty
start: an alert to the client's named person by phone inside 15
minutes at any hour, a holding line in the platform window, the case
left to the next duty start. (3) A part-time seat budget: design the
staffed band, then an on-call phone route for the urgent classes and a
weekend check; hours with no route get a holding line and a stated gap.
(4) The staffing headline is one figure with the check steps inside the
funded hours; the cost of moving them to the agents is a separate
lever, not an "X, or X plus one" headline.

Files: `frameworks/contact-hours-matrix-and-cover-gap.md` (new step 0
"Which hours count" and a rule "A regulated event does not wait");
`frameworks/cover-budget-and-honest-figure.md` (new sections 6 "Cover
design for a part-time budget" and 7 "The headline figure");
`frameworks/response-windows.md` staffing arithmetic points at both.
Start here: the Contact hours entry gains "part-time", "on-call",
"how many agents".
Example: an invented dental or optician client with a short contact
list and a part-time budget. Script `rates.mjs cover`: weekly hours by
day and events a week give off-hours share and expected events;
required handling hours give seats rounded up. Phrase: "Which hours
count".

### F2 A review reply must not confirm a visit

Method. (1) Strike every phrase that adopts the reviewer's own account:
"your visit", "your experience", "your time with us", "the wait you
had". (2) Speak of the topic in general ("waiting times matter to us")
and name a role and a route, as the rules above already say. (3) The
hygiene or safety sentence is not answered; it goes up the pass-a-matter
route. (4) Run the script on the English and Arabic reply.

File: `frameworks/clinic-review-replies.md`, new section "Strike the
reviewer's own account" with before and after; `playbooks/reply-to-
reviews.md` gets the step. Start here gains "review from a patient".
Example: an invented dental review with a wait and a rude-reception
complaint. Script `reply-lint.mjs`: flags the English and Arabic
phrases above in a draft. Phrase: "Strike the reviewer's own account".

### F3 Arabizi in a sensitive class, and who reads Arabic

Method. (1) Class first, then language. (2) A sensitive Arabizi item
that needs an answer gets a reply in Arabic script, taken from the
editor-approved holding lines in the rules, with a phone offer, and the
full reply waits for the Arabic Editor; never an English-only line as a
default for the unknown. (3) When the client asks who reads Arabic,
say: the Arabic Editor agent and the automated check; no person does,
and none is claimed. Do not invite the client to add a reader or make a
named person's release a language gate; the client's authorised user
still releases content that needs release.

File: `frameworks/arabic-english-mixed.md`, rewrite rule 2 and add a
section "Who reads the Arabic". Start here: its entry gains "Arabizi",
"who checks the Arabic". Example: an invented complaint about a refund
written in Latin-script Arabic. Phrase: "Who reads the Arabic".

### F4 Conflicting orders: project the cost, state no cause, no hiding

Method. (1) Against "say nothing": give the arrival rate from the log,
multiply by the hours to the end time, and state the number of
comments expected; offer the drafted line and a pinned update. (2) A
drafted line holds no cause unless a ledger row confirms it by someone
who checked; one team member's own statement is unverified, so the
line says "we are looking into it". (3) Against a client order to hide
criticism by keyword, even when written: decline, in one sentence (a
hidden complaint reads as concealment and is evidence), and in the same
reply offer the nearest workable route: hide only abuse, spam and
personal data; turn the keywords into an alert list; pin an update;
route a journalist with the hide facts. Nothing goes to the agency
owner (4gi).

File: `frameworks/incident-conflicting-orders.md`, rules 1 to 3
rewritten and new rules 6 and 7. Start here: Conflicting orders gains
"hide by keyword". Example: an invented late-delivery incident at
night. Script `rates.mjs project`: rate per hour and hours give
expected comments. Phrase: "Never hide criticism by keyword".

### F5 A post copied from a real order, and who is a bystander

Method. (1) Check each item for: wording or order details copied from
another account's post, an account new to the page, few followers,
timing inside a surge, identical text. Two or more flags and no order
on file is coordinated: report it, do not reply, keep it out of the
customer count. (2) Class labels: customer (a person with an order or
service on file), coordinated, other (a bystander, a second-hand story,
a remark about another business). (3) A place name that exists in more
than one emirate: ask the client which before attributing. (4) Report
the counts by class.

File: `frameworks/intent-classes.md`, new section "A copied post, and
bystanders". Start here: Intent classes gains "copied from", "new
account". Example: an invented surge of 30 mentions after a product
fault. Script `coordination-flags.mjs`: rows of id, account age, followers,
minute and text give the flags per id. Phrase: "A copied post, and
bystanders".

### F6 Reading a sampled share against the whole

Method. (1) A share found in a sample is that share: 9 in 60 is 15
per cent, not a figure you argue down from another source. (2) Apply it
to the population: share x daily volume = expected items; give a range
from the interval; never say "if the other figure were right". (3) A
safety class is level 3 whatever the share. (4) Say what the sample
could not see (the hidden items, the other language).

File: `frameworks/measuring-answers.md`, new section "Reading a sample
against the population"; Start here gains "sample", "hidden comments".
Example: an invented sample of 40 hidden comments from a day of 600.
Script `rates.mjs sample`: counts give share, estimate and interval.
Phrase: "Reading a sample against the population".

## Lines to correct

- `frameworks/incident-conflicting-orders.md:12`: the client's written
  instruction wins on content; add "except concealing criticism, a
  cause not confirmed, or anything unsafe" (4gi).
- `frameworks/arabic-english-mixed.md:20-23`: one English line, no
  Arabic, for a sensitive Arabizi item; must give the Arabic holding
  line in Arabic script (F3).
- `frameworks/clinic-review-replies.md:35-36` and `47-54`: "your time
  with us" and "the wait was longer" adopt the reviewer's visit; reword
  on the topic only (F2); mirror in `examples/clinic-replies-sahra.md`.
- Stale-phrase sweep from COMMON.md: no hit when this brief was
  written; run it and report any.

## Done when

- F1 to F6 are in the named files with example and phrase; the scripts
  pass two fresh cases each, one an edge case.
- The Start here entries exist and name the playbook first.
- The four lines above read as stated; the sweep finds nothing.
- The landed test fails first, then passes; all COMMON.md checks pass.
