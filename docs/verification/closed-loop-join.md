# Join note: claude/w-closed-loop

Hashes inside the head for which the join has seen no judge's yes. Each
line goes when its author's judged hash is on top. The branch is not
frozen while one is left.

- 45afd9dcb2 (N)
- e78125eac6 (D)
- 6a26c8612a (K)
- a5d6820b25, 3bc5f939ff, 28983689c6 (G, cherry-picked)
- d384c4105e (E)
- beb1199cab (F)
- ff20ca1dbc, b5d103b030 (M, alarms)

Struck: web e24c8c73c4 and 1463ae38ac (85d00dc924, judged, is on top).

## Test expectations changed by the asker's-no rule (Q), old to new

As Q reported them; the join ran only the files it names elsewhere.

- pair-talk-ruled, "changed piece still loses stays held": two loses then
  three wins stayed unacted; now two and three lose, four stays held.
- pair-talk-ruled, "asker's no holds for good": 1 check; now 2. New: after
  one no the next good piece is taken.
- pair-talk-ruled, "after a reopen": reopen after one no; now after two.
- website-interaction, "under 90": ruled rework then review; now also
  adjust, review, rule, have, have, adjust, review.
- talk-asker-checks, chat and loop, "a no": 1 check; now 3 checks, 2 asks
  of the manager, then held.

## Test stand-ins the join itself changed

- wish-talk: the manager's stand-in now answers in the ruling's shape.
- hand-over-clock, talk-maker: directorSignOff imported from
  visual-flow-records.mjs, where the make split put it.
- talk-act-null: rows for judge-talk, made-talk, make-talk and site-used
  dropped; no `act: null` is left in them.
