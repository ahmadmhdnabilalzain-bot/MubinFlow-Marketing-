ROLE: WORKER

# W-OPEN-TALK: one open talk, then payment, then no more questions (5cw)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 24 December 2026: "for every service, the brief should be
open-ended ... you're gonna keep asking questions until you are sure that you
have enough ... Since there's no talking after that. Once you raise the
payment for the client, that's how it's done." And earlier (5by): no stages,
no fixed order, no scripted question; "it carries on all the way to the step
where the agent is confident". (5bx): the payment page does not open while a
later step would have to guess something only the client knows.

Branch claude/w-open-talk, base claude/adoring-rubin-ijyjx6; take over what is
good from claude/w-practice-clients 3526673b88 (its split plan) and stay clear
of the files of claude/w-live-chat e8bdda9a5a: say where you would touch one.
Push there only, no pull request. Two hours, a report at 60 minutes.

## What stands in the way today

- `packages/runner/src/intake-stages.ts` and `org/intake/<service>.json`: the
  reply tool, the rules and the review still carry stages and written
  questions, which `intake-agents.ts` puts in every turn.
- Nothing in the agent's own instructions says that no question can be asked
  after payment. An agent that does not know it will not ask in time.

## Do

1. The briefing, one text for all services, at the head of the interviewing
   agent's instructions, in its own words: who the client is to it; this talk
   is the only chance; work out from the finished work backwards what every
   later step needs for THIS client; look first (their site, pages, files),
   then ask; one or two open questions a turn, following up on what was said;
   ask for real material by name; "I do not know" is an answer: offer a
   proposal and get a yes; stop only when it could explain the whole work to
   the maker with nothing left to guess; then read the whole back in plain
   words, and only then the payment. No list of questions stands in it.
2. The stages come out of the agent's path for every service. The JSON sets
   may stay as facts that payment or law needs (for example the language,
   the pages priced), checked after the talk, never read out as a list.
3. The second agent that judges "enough" reads the brief as each later maker
   would and names what that maker would have to guess. While it names one
   thing only the client knows, the payment page stays shut, in code.
4. After payment: find every place where a step can send a question to the
   client, for every service, and list it. A missing fact there is a fault of
   the interview: it goes to our side with its cause, never to the client.
   The client's pick of a concept, the approvals and the reviews they start
   themselves stay: those are their choices, not our questions.
5. Speed and loss of chat are another unit's (5bz): do not touch them.

## Prove it

- Tests that fail without the change: no stage or written question reaches the
  agent, for each service; payment refused while a gap stands; a step after
  payment cannot open a question.
- A live run through the real seats on the plan (no paid service): three
  invented clients of different services who answer briefly, dodge or change
  their mind. File the whole talks. Say honestly what a careful person would
  have asked that the agent did not.
- `npm run check`, the package tests touched, the order journeys.
- Report: hash, what was in the way, the talks' paths, what is not proved.
