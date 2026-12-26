# Talks between agents: the walk

Run on 2026-12-25. Unpaid: the real tool host and talk gate, the
in-memory store, one invented client, every seat scripted. No model was
called, so this shows the moves and the gate, not what an agent would
say. It is a walk of the talks, not of a service's order: the lead
changed that (the owner said no service's order is run).

```
cd packages/marketing
TALK_PROOF=<file> npx vitest run talk-closed-loop-walk
```

Result: 2 tests passed. With every talk confirmed, delivery is free.
With one confirmation withheld (the chair's, on one meeting action),
delivery is held and names that talk. "delivery" below is the answer of
`marketingTalkHold`, the function order delivery and close ask; no
order was delivered in this walk.

```
all confirmed | meeting: decisions proposed | delivery: not delivered: 3
    talk(s) not confirmed: <id>-dec-copywriter (copywriter with
    creative-director, waits for copywriter); <id>-dec-graphic-designer
    (graphic-designer with creative-director, waits for graphic-designer);
    <id>-dec-social-media-manager (social-media-manager with
    creative-director, waits for social-media-manager)
all confirmed | meeting: actions reported | delivery: free
all confirmed | question: the first answer refused | delivery: not
    delivered: 1 talk(s) not confirmed: <id> (copywriter with
    marketing-strategist, waits for marketing-strategist)
all confirmed | hand-over: sent back with a question | delivery: not
    delivered: 1 talk(s) not confirmed: <id> (copywriter with
    creative-director, waits for creative-director)
all confirmed | escalation: answered | delivery: not delivered: 1 talk(s)
    not confirmed: <id> (copywriter with creative-director, waits for
    copywriter)
all confirmed | override: the reviewer told | delivery: not delivered: 1
    talk(s) not confirmed: <id> (creative-director with account-manager,
    waits for creative-director)
all confirmed | talk escalation: copywriter -> creative-director
    [confirmed] ask,answer,confirm
all confirmed | talk override: creative-director -> account-manager
    [confirmed] ask,answer,confirm
all confirmed | talk hand-over: copywriter -> creative-director [confirmed]
    ask,answer,again,answer,confirm
all confirmed | talk consult: copywriter -> marketing-strategist
    [confirmed] ask,answer,again,answer,confirm
all confirmed | talk meeting-action: creative-director -> copywriter
    [confirmed] ask,answer,confirm
all confirmed | talk meeting-action: creative-director -> graphic-designer
    [confirmed] ask,answer,confirm
all confirmed | talk meeting-decisions: copywriter -> creative-director
    [confirmed] ask,answer,confirm
all confirmed | talk meeting-decisions: graphic-designer ->
    creative-director [confirmed] ask,answer,confirm
all confirmed | talk meeting-decisions: social-media-manager ->
    creative-director [confirmed] ask,answer,confirm
all confirmed | end | delivery: free
one withheld | meeting: decisions proposed | delivery: not delivered: 3
    talk(s) not confirmed: <id>-dec-copywriter (copywriter with
    creative-director, waits for copywriter); <id>-dec-graphic-designer
    (graphic-designer with creative-director, waits for graphic-designer);
    <id>-dec-social-media-manager (social-media-manager with
    creative-director, waits for social-media-manager)
one withheld | meeting: actions reported | delivery: not delivered: 1
    talk(s) not confirmed: <id>-act-1 (creative-director with
    graphic-designer, waits for creative-director)
one withheld | question: the first answer refused | delivery: not
    delivered: 2 talk(s) not confirmed: <id> (copywriter with
    marketing-strategist, waits for marketing-strategist); <id>-act-1
    (creative-director with graphic-designer, waits for creative-director)
one withheld | hand-over: sent back with a question | delivery: not
    delivered: 2 talk(s) not confirmed: <id> (copywriter with
    creative-director, waits for creative-director); <id>-act-1
    (creative-director with graphic-designer, waits for creative-director)
one withheld | escalation: answered | delivery: not delivered: 2 talk(s)
    not confirmed: <id> (copywriter with creative-director, waits for
    copywriter); <id>-act-1 (creative-director with graphic-designer, waits
    for creative-director)
one withheld | override: the reviewer told | delivery: not delivered: 2
    talk(s) not confirmed: <id> (creative-director with account-manager,
    waits for creative-director); <id>-act-1 (creative-director with
    graphic-designer, waits for creative-director)
one withheld | talk escalation: copywriter -> creative-director [confirmed]
    ask,answer,confirm
one withheld | talk override: creative-director -> account-manager
    [confirmed] ask,answer,confirm
one withheld | talk hand-over: copywriter -> creative-director [confirmed]
    ask,answer,again,answer,confirm
one withheld | talk consult: copywriter -> marketing-strategist [confirmed]
    ask,answer,again,answer,confirm
one withheld | talk meeting-action: creative-director -> copywriter
    [confirmed] ask,answer,confirm
one withheld | talk meeting-action: creative-director -> graphic-designer
    [answered] ask,answer
one withheld | talk meeting-decisions: copywriter -> creative-director
    [confirmed] ask,answer,confirm
one withheld | talk meeting-decisions: graphic-designer ->
    creative-director [confirmed] ask,answer,confirm
one withheld | talk meeting-decisions: social-media-manager ->
    creative-director [confirmed] ask,answer,confirm
one withheld | end | delivery: not delivered: 1 talk(s) not confirmed:
    <id>-act-1 (creative-director with graphic-designer, waits for
    creative-director)
```

## Not shown here

- A paid run with real models.
- The tools side in this walk: each share filed its own run
  (`closed-loop-*.md`, `open-talk.md`).
- Channels marked `"built": false` in `org/talk-channels.json`:
  rule-read, direction, guide-research.
- The number of extra model calls per channel: not measured.
