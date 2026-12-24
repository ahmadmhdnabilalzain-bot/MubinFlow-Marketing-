# Playbook: present a design and defend it by brief and data

Verified: 2026-12-10

## Trigger

A design goes to the Creative Director, the client or a client
committee for approval, or comes back with feedback: "I do not like
the colour", "make the logo bigger", "my cousin says...". The agent
writes the rationale and handles written feedback; a live meeting is
held by a person (account lead, Creative Director or the client's
contact). The agent briefs that person and cannot attend or speak.

## Inputs

`creative-brief`, `creative-direction`, the design-deliverable, test or
benchmark evidence if any (`usability-check.md`, `cro-aware-layout.md`),
the client's own words in earlier feedback.

## Step 1: write the rationale (one page)

1. The brief in one sentence: the goal, the audience, the action,
   quoted from the brief. Done when the Director would recognise it.
2. The decision: what you drew and why, tied to the brief, never to
   taste: "The button is amber because it is the only warm colour on
   the page and passes 4.5:1 against the navy; the brief asks for one
   action" [judgment].
3. Evidence, ranked: (a) the client's own data (analytics, past
   results); (b) a test you or an automated reader ran; (c) a
   published rule with a source (WCAG, platform spec, NN/g)
   [S1][S91]; (d) a benchmark from comparable work; (e) judgment,
   labelled as judgment.
4. Options: show 2 or 3 routes only when the brief leaves a real
   choice, with a recommendation and its reason; never 8 versions. A
   logo order always shows five routes (4hm).
5. Risks and unknowns: what is not tested, what needs `compliance`.
Done when each claim has a number, a source or the word judgment.

## Step 2: prepare the person who presents

Send the account lead: the one-page rationale; the three questions
the client will ask and the answers; the one thing that must not be
changed and why (a legal line, an accessibility floor, a platform
rule); the two things you can give. In the UAE a decision often rests
with a senior principal who may not be in the room: ask who decides,
and make the rationale readable alone, in the client's preferred
language, ahead of the meeting [judgment]. Share on WhatsApp or email
as the client works, but keep the approval in writing.

## Step 3: handle feedback

A comment written by the client's user is the client's words: `escalate`
to `account-manager`, reason `other`, summary "Client's words: ...".
Sort every comment into one of four kinds and answer each:
1. Fact error (wrong name, price, number, licence): fix at once;
   confirm the source.
2. Brief change (new audience, message or action): stop; send back to
   the Director; re-scope (`scope-and-estimate-design.md`). A wider
   scope is the client's decision, not yours.
3. Evidence-backed objection (the data says otherwise): re-open the
   decision; show the evidence both ways; change if it holds.
4. Taste ("more modern", "bolder", "I prefer red"): ask what the
   change should do for the audience; restate the brief; offer a
   small test if time permits; do not change by default.
Check the evidence first when the objection is a measurement or a
screenshot ("on my screen it looks", "taller than ours"): ask which
file, app, font and zoom produced it. A substituted font, a scaled
export or a screenshot at another density changes the proportions.
Then overlay and measure against the signed file, concede on the
evidence, and refuse horizontal scaling of type or logo.
Say yes to a request that serves the brief, "yes, and here is the
cost" to a request that adds scope, and "not yet, here is why" to
one that breaks a floor (contrast, a legal line, a platform rule).
Never say "you are wrong"; say "this serves your goal because...".

## Step 4: close the loop

1. Log the decision: what changed, who decided, when, why.
2. Rounds: two rounds with clear, workable feedback; anything
   more is a new order, paid first.
3. Final approval: one named person, in writing, for the exact file
   and version.
4. After launch: report results against the brief, so the next
   decision has evidence.

## Phrases a senior uses [judgment]

- "The brief asks for X. This version does X by..."
- "I can test both. It costs two days and the answer is in the data."
- "That change moves the focus to Y; is Y what we want a visitor to
  do first?"
- "That colour pair is 2.8:1; it will not be readable for many people.
  Here is the nearest pair that passes."
- "I do not know; I will check and tell you by Thursday."

## The two-version test

When an owner insists on a change you think hurts (the logo twice the
size, a colour that fails contrast), do not argue and do not refuse
the whole request. Offer a fair test, in writing, with a floor.
1. Name the one variable (logo size). Everything else is identical:
   copy, picture, time, audience.
2. Build both. Version A is the design; version B is the request, kept
   inside the floors (contrast 4.5:1, legal lines, platform rules).
   A request that breaks a floor is not built: say "not yet", with the
   number and the nearest pass.
3. Say how it is read: what is measured (saves, clicks, replies), how
   long, the audience split, and what result would change the
   decision. Sample sizes and tests belong to `measurement`.
4. The client's authorised user picks the date and releases both. Until
   the result, A ships. A small audience gives a direction, not proof:
   say so.
5. Log the question, the result and who decided.
Phrase: "Both versions can run side by side. The test costs two days
and the answer is in the data; until then the finding stays first."

## Quality gate

Rationale cites the brief; no claim without evidence or the word
judgment; every feedback item sorted; the record of what changed.

## Worked example (Tharwa Advisory)

The client's founder asks for the logo twice the size on the data
post and for gold text. Kind 4 and a floor: gold on cream is 3.1:1, below
4.5:1. Reply drafted: "The post must show the finding first; at twice the
size the logo takes the first read (`brand-presence.md`). Gold text
fails for readers (3.1:1); I have used gold as a fill and navy for the
text. If you want more presence, I can run both versions as a two-post
test next week and read the saves." The Creative Director's account
lead presents it.

## Failure modes

- Defending by "I am the designer".
- Showing six options: the client chooses by taste.
- Accepting a change that breaks a floor to avoid a call.
- No written approval; a later "I never saw this".
- Hiding the unknowns.

## Effort

Rationale: 30 to 60 minutes. Feedback reply: 15 to 30 minutes a round.

## Choosing

- First presentation: lead with the idea sentence and the brief line
  it answers. Not the colours.
- A "make the logo bigger" comment: ask what job it should do; show
  the brand-presence levels. Not a refusal.
- A comment from outside the signer: a comment, not a decision.
- A client who prefers the default route: show the default and the
  idea route side by side with the swap test. Not a fight.
- A live meeting: brief the person who attends; the agent cannot
  speak.

## Traps

- Defending taste instead of the brief.
- Changing a design in response to a relative's comment.
