# After "does not stand": only changed work, taken by the asker

Stand-in answers, no model call. Run at 534ba52f5e.

```
node --import tsx --test \
  tools/talk-rework.test.mjs \
  tools/talk-rework-hand.test.mjs \
  tools/talk-replaced.test.mjs \
  tools/talk-one-note.test.mjs \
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
ok 12 - the same words: the same work
ok 13 - other spacing and lines: the same work
ok 14 - a zero-width space: the same work
ok 15 - a byte order mark: the same work
ok 16 - a right-to-left mark: the same work
ok 17 - a letter composed two ways: the same work
ok 18 - keys in another order: the same work
ok 19 - JSON written as text: the same work
ok 20 - a changed word: new work
ok 21 - a changed Arabic word: new work
ok 22 - another order of lines: new work
ok 23 - a field gone: new work
ok 24 - a zero-width joiner: the same work
ok 25 - a zero-width non-joiner: the same work
ok 26 - a left-to-right mark: the same work
ok 27 - an Arabic letter mark: the same work
ok 28 - directional isolates: the same work
ok 29 - a right-to-left isolate: the same work
ok 30 - a soft hyphen: the same work
ok 31 - a word joiner: the same work
ok 32 - a capital letter: new work
ok 33 - only the comparison drops them: the work keeps its letters
ok 34 - nothing at all is still a value
ok 35 - ruled no after two makes: held, nothing bought, also on a rerun
ok 36 - a maker whose thing was made again is not told none was bought
ok 37 - ruled no with a make left: the maker follows the ruling once more
ok 38 - ruled no, made once more and still refused by the judge: held
ok 39 - the judge dies on the remade thing: a rerun asks again, passed
ok 40 - the judge dies on the remade thing: a rerun asks again, held
ok 41 - an unreadable confirmation is asked again of the judge itself
ok 42 - the manager who rules on a made thing is sent the sheet and it
ok 43 - ruled no: a sheet that differs only in spacing buys nothing
ok 44 - ruled no: the same thing made again is not put to the judge
ok 45 - study sheets: the same sheets hold, new ones are reported
ok 46 - open talk: the same answer holds; a new one ends it
ok 47 - handed over: the same answer on a rerun is still no act
ok 48 - a dropped guide still unconfirmed holds a second run
ok 49 - open talk: "Done." comes back with the open point; a full answer closes
ok 50 - the builder reads the note the director rewrote, not the plan's
ok 51 - a refused studies talk leaves a held row, through runBound
ok 52 - studies talk: the row is filed when refused and taken off once the talk 
ok 53 - design talk: the row is filed when refused and taken off once the talk c
ok 54 - stranger-buyer: spaces alone are no work on a ruling
ok 55 - stranger-buyer: changed words need the director's own yes
ok 56 - wish check: a re-spaced piece is no work and no one is asked
ok 57 - wish check: a changed piece passes only on the director's yes
ok 58 - wish check: a talk the director leaves unconfirmed shows nothing
ok 59 - studies choice: the builder reads the new record, not the old
ok 60 - opening note: the design reads the new note, not the old
ok 61 - research notes: the block holds the new record, not the old
ok 62 - a dropped guide: the block holds the new record, not the old
ok 63 - another document: round 2 is filed unsigned and used by nobody
ok 64 - another document given back unchanged holds; nothing is filed
ok 65 - another document the reader does not take is not filed
ok 66 - a website document: the hand-over leaves it to make, and the tries over 
ok 67 - studies choice: the director reworks, the developer takes it
ok 68 - studies choice: the same record again holds, no one asked
ok 69 - studies choice: a rework the developer does not take holds
ok 70 - research notes: its writer reworks it and the asker takes it
ok 71 - research notes: the same record, or a no, holds
ok 72 - dropped guide: its writer reworks it and the asker takes it
ok 73 - dropped guide: the same record, or a no, holds
ok 74 - opening note: its writer reworks it and the asker takes it
ok 75 - opening note: the same record, or a no, holds
ok 76 - opening note: the prompt writer, who uses it, is the one who takes it
# tests 76
# pass 76
# fail 0
```
