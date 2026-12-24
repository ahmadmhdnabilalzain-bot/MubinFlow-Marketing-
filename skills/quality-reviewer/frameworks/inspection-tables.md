# Inspection tables: code letters and the normal, tightened and reduced plans

Read when a lot has a lot size and an AQL and someone asks "what sample,
what accept number". It gives the plan for any lot size, at the AQLs an
agency uses (0.010 to 6.5), for each state of
[switching](inspection-switching.md). The plan arithmetic behind it is in
[acceptance sampling](../library/review-method/acceptance-sampling.md).
Verified: 2026-12-14. Source: MIL-STD-105E, Tables I, II-A, II-B, II-C,
read from the 1989 scan [S37700]. ANSI/ASQ Z1.4 keeps the same tables
with a few edits, so say "the published scheme" or "MIL-STD-105E", never
"ISO 2859-1", which was not read [S37700].

## How to read a plan (clause 4.9) [S37700]

1. Lot size and inspection level give a code letter (Table I).
2. Code letter and AQL give the plan: sample size n, accept number Ac,
   reject number Re. Faults found at most Ac: accept. At least Re: reject.
3. The lists below name only letters that hold a plan. Any other
   letter carries an arrow in the standard. With the listed letters
   in order (first is 0/1, second is 1/2 or 0/2): a letter before the
   first uses the first plan; the letter right after the first reads
   up to the first plan; the letter after that reads down to the
   second plan; a letter past the last listed uses the last. Take the
   sample size of the plan used, not of the arrow's own letter
   [S37700].
4. If n equals or exceeds the lot size, inspect every item.
5. Level II unless there is a reason: level I when less discrimination
   will do, level III when more is needed; S-1 to S-4 are for small
   samples where large risks are accepted [S37700].
6. Class by class: major and minor each have their own AQL; critical
   is checked on every asset
   ([severity](severity-and-the-budget.md)).

## Table I: code letter by lot size [S37700]

| Lot size | S-1 | S-2 | S-3 | S-4 | I | II | III |
|---|---|---|---|---|---|---|---|
| 2 to 8 | A | A | A | A | A | A | B |
| 9 to 15 | A | A | A | A | A | B | C |
| 16 to 25 | A | A | B | B | B | C | D |
| 26 to 50 | A | B | B | C | C | D | E |
| 51 to 90 | B | B | C | C | C | E | F |
| 91 to 150 | B | B | C | D | D | F | G |
| 151 to 280 | B | C | D | E | E | G | H |
| 281 to 500 | B | C | D | E | F | H | J |
| 501 to 1,200 | C | C | E | F | G | J | K |
| 1,201 to 3,200 | C | D | E | G | H | K | L |
| 3,201 to 10,000 | C | D | F | G | J | L | M |
| 10,001 to 35,000 | C | D | F | H | K | M | N |
| 35,001 to 150,000 | D | E | G | J | L | N | P |
| 150,001 to 500,000 | D | E | G | J | M | P | Q |
| 500,001 and over | D | E | H | K | N | Q | R |

## Sample sizes by code letter [S37700]

| Letter | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| Normal, tightened n | 2 | 3 | 5 | 8 | 13 | 20 | 32 | 50 |
| Reduced n | 2 | 2 | 2 | 3 | 5 | 8 | 13 | 20 |

| Letter | J | K | L | M | N | P | Q | R |
|---|---|---|---|---|---|---|---|---|
| Normal, tightened n | 80 | 125 | 200 | 315 | 500 | 800 | 1,250 | 2,000 |
| Reduced n | 32 | 50 | 80 | 125 | 200 | 315 | 500 | 800 |

Tightened inspection also has a letter S (n 3,150), which no row of
Table I reaches.

## Normal inspection (Table II-A): letter and Ac/Re by AQL [S37700]

Each line is one AQL (per cent). Plans run from the first (0/1) to
the last (21/22) letter; larger lots than the last letter use it.

```
0.010 Q 0/1
0.015 P 0/1
0.025 N 0/1, R 1/2
0.040 M 0/1, Q 1/2, R 2/3
0.065 L 0/1, P 1/2, Q 2/3, R 3/4
0.10  K 0/1, N 1/2, P 2/3, Q 3/4, R 5/6
0.15  J 0/1, M 1/2, N 2/3, P 3/4, Q 5/6, R 7/8
0.25  H 0/1, L 1/2, M 2/3, N 3/4, P 5/6, Q 7/8, R 10/11
0.40  G 0/1, K 1/2, L 2/3, M 3/4, N 5/6, P 7/8, Q 10/11, R 14/15
0.65  F 0/1, J 1/2, K 2/3, L 3/4, M 5/6, N 7/8, P 10/11, Q 14/15, R 21/22
1.0   E 0/1, H 1/2, J 2/3, K 3/4, L 5/6, M 7/8, N 10/11, P 14/15, Q 21/22
1.5   D 0/1, G 1/2, H 2/3, J 3/4, K 5/6, L 7/8, M 10/11, N 14/15, P 21/22
2.5   C 0/1, F 1/2, G 2/3, H 3/4, J 5/6, K 7/8, L 10/11, M 14/15, N 21/22
4.0   B 0/1, E 1/2, F 2/3, G 3/4, H 5/6, J 7/8, K 10/11, L 14/15, M 21/22
6.5   A 0/1, D 1/2, E 2/3, F 3/4, G 5/6, H 7/8, J 10/11, K 14/15, L 21/22
```

## Tightened inspection (Table II-B): letter and Ac/Re by AQL [S37700]

Same letters and n as normal. The first plan sits one letter later than
in normal inspection, and the ladder ends at 18/19.

```
0.010 R 0/1
0.015 Q 0/1
0.025 P 0/1
0.040 N 0/1, R 1/2
0.065 M 0/1, Q 1/2, R 2/3
0.10  L 0/1, P 1/2, Q 2/3, R 3/4
0.15  K 0/1, N 1/2, P 2/3, Q 3/4, R 5/6
0.25  J 0/1, M 1/2, N 2/3, P 3/4, Q 5/6, R 8/9
0.40  H 0/1, L 1/2, M 2/3, N 3/4, P 5/6, Q 8/9, R 12/13
0.65  G 0/1, K 1/2, L 2/3, M 3/4, N 5/6, P 8/9, Q 12/13, R 18/19
1.0   F 0/1, J 1/2, K 2/3, L 3/4, M 5/6, N 8/9, P 12/13, Q 18/19
1.5   E 0/1, H 1/2, J 2/3, K 3/4, L 5/6, M 8/9, N 12/13, P 18/19
2.5   D 0/1, G 1/2, H 2/3, J 3/4, K 5/6, L 8/9, M 12/13, N 18/19
4.0   C 0/1, F 1/2, G 2/3, H 3/4, J 5/6, K 8/9, L 12/13, M 18/19
6.5   B 0/1, E 1/2, F 2/3, G 3/4, H 5/6, J 8/9, K 12/13, L 18/19
```

## Reduced inspection (Table II-C): letter and Ac/Re by AQL [S37700]

Reduced sample sizes are the third row of the sizes table. The reject
number is more than one above the accept number from the second plan
on: a count in the gap is explained under
[switching](inspection-switching.md). The ladder ends at 10/13.

```
0.010 Q 0/1
0.015 P 0/1
0.025 N 0/1, R 0/2
0.040 M 0/1, Q 0/2, R 1/3
0.065 L 0/1, P 0/2, Q 1/3, R 1/4
0.10  K 0/1, N 0/2, P 1/3, Q 1/4, R 2/5
0.15  J 0/1, M 0/2, N 1/3, P 1/4, Q 2/5, R 3/6
0.25  H 0/1, L 0/2, M 1/3, N 1/4, P 2/5, Q 3/6, R 5/8
0.40  G 0/1, K 0/2, L 1/3, M 1/4, N 2/5, P 3/6, Q 5/8, R 7/10
0.65  F 0/1, J 0/2, K 1/3, L 1/4, M 2/5, N 3/6, P 5/8, Q 7/10, R 10/13
1.0   E 0/1, H 0/2, J 1/3, K 1/4, L 2/5, M 3/6, N 5/8, P 7/10, Q 10/13
1.5   D 0/1, G 0/2, H 1/3, J 1/4, K 2/5, L 3/6, M 5/8, N 7/10, P 10/13
2.5   C 0/1, F 0/2, G 1/3, H 1/4, J 2/5, K 3/6, L 5/8, M 7/10, N 10/13
4.0   B 0/1, E 0/2, F 1/3, G 1/4, H 2/5, J 3/6, K 5/8, L 7/10, M 10/13
6.5   A 0/1, D 0/2, E 1/3, F 1/4, G 2/5, H 3/6, J 5/8, K 7/10, L 10/13
```

## Worked reads [S37700]

- Lot of 500 stills, level II: letter H. AQL 1.0 normal lists E 0/1,
  H 1/2: H is listed, n 50, accept 0 or 1, reject 2.
- Lot of 2,000, level II: letter K. AQL 4.0 normal: K 10/11, n 125.
  Tightened at 4.0: K 8/9, n 125. Reduced: K 5/8, n 50.
- Lot of 30, level II: letter D. At AQL 1.0 D is before E 0/1: use
  E, n 13, accept 0, reject 1.
- Lot of 150, level II: letter F, right after E 0/1: read up, E 0/1,
  n 13. Lot of 280: letter G, next: read down, H 1/2, n 50.

Traps: reading Ac and Re off a letter that carries an arrow; using the
normal n for a reduced plan; reading a lot of 90 at level II as D (it
is E); mixing the AQL of one class with the plan of another.
