# Roads to the right passage: measured

Made with real Sonnet calls by `tools/meaning-roads.mjs` at commit
`e622fc8f3` (removed after: it started the model outside the door).

The judged column is the measure (the lead's decision, 24 December): the
fixed key counts one right page where several answer. The key stays as a
second number.
Right answer in the top five; tokens and seconds are per question, for
a bare call (through the knowledge door a call is heavier: see
meaning-live.md). The key was fixed before any run and names particular
sections, so the second measure below is given beside it. The file index
road counts a right file, which is more lenient than the other rows.

| road | of 20 | of 20 unseen | all | tokens | seconds |
|---|---|---|---|---|---|
| search today | 7 | 2 | 23% | 0 | 3.0 |
| phrasings, fused | 9 | 6 | 38% | 1485 | 4.2 |
| today + reader picks | 9 | 5 | 35% | 4041 | 2.3 |
| phrasings + wide index read | 14 | 9 | 58% | 23183 | 7.2 |
| full file index read (by file) | 13 | 12 | 63% | 18023 | 0.8 |
| both together, read again | 13 | 8 | 53% | 28919 | 7.5 |

Missed:

Second measure, a separate strict reader saying whether any of the five
answers the question: search today 19 of 40; phrasings + wide index read 40;
both together 40. Control, another question's five: 0.

- search today:
  m01 m04 m05 m07 m09 m10 m12 m14 m15 m16 m18 m19 m20 u01 u02 u03 u04 u05 u06
  u08 u09 u10 u11 u12 u13 u14 u15 u16 u18 u19 u20
- phrasings, fused:
  m01 m04 m05 m07 m09 m10 m11 m12 m15 m16 m18 u02 u05 u06 u08 u10 u11 u12 u13
  u14 u15 u16 u18 u19 u20
- today + reader picks:
  m01 m04 m05 m07 m09 m12 m15 m16 m18 m19 m20 u02 u03 u05 u06 u08 u09 u10 u11
  u12 u13 u15 u16 u18 u19 u20
- phrasings + wide index read:
  m01 m04 m05 m07 m11 m18 u03 u04 u05 u06 u10 u11 u13 u14 u15 u18 u19
- full file index read (by file):
  m01 m04 m05 m07 m11 m16 m18 u03 u05 u06 u10 u11 u14 u15 u18
- both together, read again:
  m01 m04 m05 m06 m07 m11 m18 u03 u04 u05 u06 u10 u11 u12 u13 u14 u15 u17 u18
