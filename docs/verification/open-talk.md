# Open talk at the seat door (w-talks-l)

Proof of 25 December 2026. Command:
`node --import tsx tools/fixtures/open-talk-scenario.mjs`

What is real: `claudeAsk`, the usage gateway, the knowledge door, the
agents' own `SKILL.md`, their models from `org/runtime.json`, the talk
rules. What is not: the Claude command is a stand-in, so **no real agent
answered and nothing was paid** (no paid call was allowed in this unit).
The costs shown are the stand-in's 0.01 a call. A live run with real
agents is still to be done.

A seat that asks nothing makes one call and one usage line, as before.
One thing differs: its system text now starts with the invite (size at
the end of the output).

```text

## 1. never asks
  call copywriter step web-copy model claude-sonnet-5-6
  work returned: Built for Ajman.
  cost USD: 0.01
  delivery held by: nothing

## 2. asks, the one asked asks too, then a second colleague
  call copywriter step web-copy model claude-sonnet-5-6
  call web-developer step web-copy-talk model claude-sonnet-5-6
  call creative-director step web-copy-talk-talk model claude-opus-5-6
  call web-developer step web-copy-talk model claude-sonnet-5-6
  call copywriter step web-copy model claude-sonnet-5-6
  call gulf-reader step web-copy-talk model claude-sonnet-5-6
  call copywriter step web-copy model claude-sonnet-5-6
  talk web-developer [confirmed] in web-copy--copywriter.json
    copywriter ask: How long may the hero line be?
    web-developer answer: Forty characters.
    copywriter confirm: under forty.
  talk gulf-reader [confirmed] in web-copy--copywriter.json
    copywriter ask: Should the line name the city?
    gulf-reader answer: Name the city: Ajman.
    copywriter confirm: I name Ajman.
  talk creative-director [confirmed] in web-copy-talk--web-developer.json
    web-developer ask: What tone for the hero line?
    creative-director answer: Warm and plain.
    web-developer confirm: plain words.
  work returned: Built for Ajman.
  cost USD: 0.07
  delivery held by: nothing

## 3. never agreed: three rounds, then the manager rules
  call copywriter step web-copy model claude-sonnet-5-6
  call web-developer step web-copy-talk model claude-sonnet-5-6
  call copywriter step web-copy model claude-sonnet-5-6
  call web-developer step web-copy-talk model claude-sonnet-5-6
  call copywriter step web-copy model claude-sonnet-5-6
  call web-developer step web-copy-talk model claude-sonnet-5-6
  call copywriter step web-copy model claude-sonnet-5-6
  call managing-director step web-copy-talk model claude-opus-5-6
  call copywriter step web-copy model claude-sonnet-5-6
  call web-developer step web-copy-talk model claude-sonnet-5-6
  call copywriter step web-copy model claude-sonnet-5-6
  talk web-developer [confirmed] in web-copy--copywriter.json
    copywriter ask: May it be longer than forty?
    web-developer answer: Forty characters.
    copywriter again: May it be longer than forty?
    web-developer answer: Forty characters.
    copywriter again: May it be longer than forty?
    web-developer answer: Forty characters.
    copywriter again: May it be longer than forty?
    managing-director ruling: Forty at most.
    copywriter confirm: I have it: forty at most.
    web-developer confirm: I have it.
  work returned: Built for Ajman.
  cost USD: 0.11
  delivery held by: nothing

## 4. the confirmation is withheld: work is not handed over
  call copywriter step web-copy model claude-sonnet-5-6
  call web-developer step web-copy-talk model claude-sonnet-5-6
  call copywriter step web-copy model claude-sonnet-5-6
  call copywriter step web-copy model claude-sonnet-5-6
  talk web-developer [answered] in web-copy--copywriter.json
    copywriter ask: How long may the hero line be?
    web-developer answer: Forty characters.
  work returned: (none)
  cost USD: -
  delivery held by: talk
INT-open-talk/web-copy/copywriter>web-developer#6c8f020b: copywriter with
web-developer is answered, not confirmed
  run stopped: talk INT-open-talk/web-copy/copywriter>web-developer#6c8f020b:
copywriter did not say SETTLED or ask again

The invite every asking seat is sent: 665 characters, the same for a role
each call (it sits in the cached system text).
```

## Same request as before, for a seat that does not ask

One copywriter call run on `claude/w-closed-loop` (9b275577) and on this
branch, capturing the Claude command's arguments, system text and stdin
(25 December 2026, stand-in command, nothing paid):

```text
calls base/mine: 1 1
answer keys equal: True
stdin equal byte for byte: True 25503
argument count: 19 19
differs at arg 16 flag --system-prompt-file | invite once: 1 
  | equal once removed: True
invite chars: 667 tokens (cl100k): 157
```

The token count is by `tools/lib/token-count.mjs` (cl100k), not Claude's
own tokenizer, so treat 157 as an estimate.

## Hand-over on the tools road

Stand-in Claude command, real door; nothing paid. The walk uses the
`social-content` service: a website order also loads its sector bar.

```
readers: web-developer, seo-specialist, cro-specialist, graphic-designer
held before:
  hand-over: web-developer has not confirmed website-copy v1 (hand-overs)
  hand-over: seo-specialist has not confirmed website-copy v1 (hand-overs)
  hand-over: cro-specialist has not confirmed website-copy v1 (hand-overs)
  hand-over: graphic-designer has not confirmed website-copy v1 (hand-overs)
call web-developer step hand-over claude-sonnet-5-6
call seo-specialist step hand-over claude-sonnet-5-6
call cro-specialist step hand-over claude-sonnet-5-6
call graphic-designer step hand-over claude-opus-5-6
talk web-developer -> copywriter [confirmed]
talk seo-specialist -> copywriter [confirmed]
talk cro-specialist -> copywriter [confirmed]
talk graphic-designer -> copywriter [confirmed]
held after: nothing
```

## A run that ends without its move

The real orchestrator, the agents played by a script
(`talk-unclosed.test.ts`, output of the run):

```
never closes: 3 runs; talk answered; task blocked; told 1 [social-media-
  manager-with-copywriter]
closes on turn 2: 2 runs; talk confirmed; told 0
crash between: 3 turns, one of them died; told 1
talk-task opener: 3 turns; told 1
escalation task: run 2 times by the walk; its talk answered "Take the first."
```
