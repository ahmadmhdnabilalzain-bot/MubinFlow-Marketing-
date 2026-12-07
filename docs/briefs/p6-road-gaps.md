# The road's gaps: releases, silence, and pictures that fit

ROLE: WORKER

Two parts, one worker each, file sets apart; your kickoff message
names your part and branch. Time limit 180 minutes.
`docs/briefs/p-common.md` binds you (how you work, checks, rules,
report). Report to the lead (the session named in your kickoff
message).

| Part | What | Branch |
|---|---|---|
| R | release and silence reach the worker | `claude/p6-gap-release` |
| P | a picture in its platform's form | `claude/p6-gap-picture` |

Read first, both parts: `docs/briefs/p-common.md` and what it
names; `packages/road/ACCOUNT.md` and the road's tests on
`origin/claude/p6-road` (an end-to-end walk on the production
host; each gap below is pinned there by an assertion that goes
red when the gap is closed: make it go red, then correct that
assertion in your branch by merging the road's branch first);
`LEDGER.md` 4be (silence approves after the client's hours;
never for a regulated client or for what is not a piece).

## Part R

Found by the walk. A person's release of a held action is kept as
a release record, but the action keeps `allowedBy: "awaiting"`;
the worker's batch door refuses a leased action that is still
awaiting and puts it back for ever; nothing turns awaiting into
the person. And silence approves the documents of a step, while a
held action nobody answers only expires: with pieces as held
actions, the owner's rule that silence approves a piece is not in
force.

Decisions:

1. A release by a person (the client's owner in the application,
   the operator in the console, a decision in the pilot) moves
   the action itself, in the same transaction as the release
   record: allowed by that person, with the release named; the
   worker then carries it out once. A refusal by the person (the
   return with a comment) cancels it with that reason. Tests
   through the service the application calls and through the
   worker.
2. Silence on a piece: when the client's setting gives hours and
   the client is not regulated (the brief's verdict "yes" or
   "unsure" both count as regulated here), a piece shown to the
   client and neither approved nor returned within those hours is
   released by the rule: the action is allowed by
   `silence-rule` with the setting and the hours named, an audit
   entry is written, the client's screen says it went out because
   no answer came, and the worker carries it out. The hours run
   from when the client was shown the piece, in Gulf time, and a
   piece whose latest time passes first still expires. Never for
   an action that spends money, a reply, or a message to
   customers: those always wait for a person.
3. The client sees, on each waiting piece, when silence will
   release it (or that it will not, and why).
4. **A signed piece becomes a post.** Found by the same walk:
   nothing stores a post; `release_request` names a post that
   must already be stored, so the agents' finished pieces never
   become posts or actions. When a piece's deliverable (a design
   deliverable or a video deliverable) is signed off and its slot
   is in a released calendar, the host stores the post in one
   transaction: the words from the piece's signed copy
   deliverable, the files the deliverable cites (for each
   platform of the slot, the file exported for that platform;
   where none exists the post is not made and the reason is
   named), the platform and the hour from the slot (the computed
   hour where the slot leaves it open), and the held action that
   awaits the client. It is made once for a piece and platform; a
   returned piece's new version replaces the post's content and
   asks the client again. The agents' `release_request` then has
   a post to name. Tests with the walk's own pieces.
5. Proof with no model, on the production host's rig: release,
   return, silence within hours, silence refused for a regulated
   client, silence refused for a spending action; each carried
   out or held exactly once across two workers.

## Part P

Found by the walk. The studio makes a still as a PNG on the
composition's own canvas; Instagram takes JPEG between 4:5 and
1.91:1; the profile's checker refuses the PNG and the 9:16 shape;
nothing converts a picture, and `film_finish` exports films only.

Decisions:

1. A picture is exported through its platform's delivery profile
   as a film is: one function in the finishing package takes a
   signed design deliverable's master (lossless, at the largest
   size any chosen platform needs) and writes each platform's
   file: the format, colour space, pixel size and ratio the
   profile states, by re-rendering the composition at that ratio
   where the piece's production plan gives a layout for it, and
   refusing a crop the plan did not design (never a stretched or
   blindly cropped picture); a carousel's slides alike, in order.
   The profile's checker runs on every file.
2. The production plan of a picture names the ratios it is
   designed for; the calendar's slot names the platforms; a slot
   whose platform needs a ratio the plan lacks is refused at the
   plan's review with the reason.
3. A tool act for it: the graphic designer exports a signed
   design deliverable (an act of the existing media or finishing
   tool, as fits the code: say which and why), gated like a
   film's export; each file recorded as a finishing act.
4. Encoding quality is data from the profile's page (JPEG quality
   and chroma as the platform's own guidance states, else marked
   as judgement); text edges and brand colours are checked after
   encoding (the colour difference from the master within a
   stated bound) and a file that fails is refused.
5. Proof: a made-up square master and a 4:5 layout exported for
   Instagram feed, a story, LinkedIn and X; each passes its
   profile; a 9:16-only plan refused for the feed; you look at
   the files at full size and say what you see.

## Out of scope

Films; connectors; `HANDOVER.md`, `LEDGER.md`.
