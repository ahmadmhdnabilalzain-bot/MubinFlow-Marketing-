# After "does not stand": only changed work, taken by the asker

Stand-in answers, no model call. Run at b93f4bd8de.

```
node --import tsx --test \
  tools/talk-maker.test.mjs \
  tools/talk-real-work.test.mjs \
  tools/talk-real-work-reader.test.mjs \
  tools/hand-over-clock.test.mjs \
  tools/reader-talk-ruling.test.mjs \
  tools/ruling-made-thing.test.mjs \
  tools/really-changed.test.mjs \
```

```
ok 1 - the clock tries a ruled, open hand-over again
ok 2 - a maker who never delivers: counted tries, then held with a row
ok 3 - the line drops at the one who asked: a try left, no row
ok 4 - released and then delivered: the clock takes the row off
ok 5 - a ruling that does not stand reaches the writer
ok 6 - a writer who changes nothing on the ruling holds
ok 7 - a director who says no in words is not filed as a yes
ok 8 - an answer with no confirmed field is asked again
ok 9 - the director's no holds against a reading that passes
ok 10 - a yes while its own faults stand is unclear
ok 11 - a silent director is asked three times over all runs
ok 12 - laid out otherwise is the same work
ok 13 - another word, mark, order or number is new work
ok 14 - nothing at all is still a value
ok 15 - ruled no after two makes: held, nothing bought, also on a rerun
ok 16 - a maker whose thing was made again is not told none was bought
ok 17 - ruled no with a make left: the maker follows the ruling once more
ok 18 - ruled no, made once more and still refused by the judge: held
ok 19 - the judge dies on the remade thing: a rerun asks again, passed
ok 20 - the judge dies on the remade thing: a rerun asks again, held
ok 21 - an unreadable confirmation is asked again of the judge itself
ok 22 - the manager who rules on a made thing is sent the sheet and it
ok 23 - ruled no: a sheet that differs only in spacing buys nothing
ok 24 - ruled no: the same thing made again is not put to the judge
ok 25 - opening note: a new sentence alone holds
ok 26 - studies choice: a new sentence alone holds
ok 27 - guide handed over: a new sentence alone holds
ok 28 - guide dropped: a new sentence alone holds
ok 29 - study sheets: the same sheets hold, new ones are reported
ok 30 - open talk: the same answer holds; a new one ends it
ok 31 - hand-over: only a changed document the reader takes ends it
ok 32 - handed over: the same answer on a rerun is still no act
ok 33 - a dropped guide still unconfirmed holds a second run
ok 34 - stranger-buyer: spaces alone are no work on a ruling
ok 35 - stranger-buyer: changed words need the director's own yes
ok 36 - wish check: a re-spaced piece is no work and no one is asked
ok 37 - wish check: a changed piece passes only on the director's yes
ok 38 - wish check: a talk the director leaves unconfirmed shows nothing
# tests 38
# pass 38
# fail 0
```
