# The exam of the cheap-look block (LEDGER 5co)

Set by a worker who did not build the block. Answers written before any
run, from each picture seen at full size. The block's builder is not to
read this folder.

47 pieces: 14 pictures the owner rejected (`answers-rejected.json`, his
words beside each), 5 refused by the lead or a reviewer
(`answers-refused.json`), 12 master sheets that must pass
(`answers-masters.json`), 12 pages written by hand (`pages/`,
`answers-pages.json`): 4 that must pass, 5 with one or two faults, a
squeezed phone page, a wrong Arabic page and a theme-shop page. Four
added at the lead's ask: a tilting lit panel, a pinned scroll scene and a
twelve-card shop list (all must pass), and the cream, rust and serif
template look (must stop). Their pictures are ones already in the repo.

- `expect`: lines broken, and where. `doubt`: never counted. Any other
  line named is wrong; `wrong` notes traps.
- A master may be named only for the lines its own case page lists as
  "Not ours" (read at run time, B number to C line), plus the sheet's own
  layout lines. No list of a site's faults is copied here.
- Master sheets are not in git: fetch with
  `node tools/clean-pool-pictures.mjs fetch <site> --lane exam`.
  Only the visit and phone sheets were seen and are to be given.
- Run the code half (free): `node tools/clean-pool-exam.mjs --block <tree
  of the block's branch>`. An [eye] line is not missed by it.
- Mark an eye reviewer's answers: add `--named answers.json`, shaped
  `{"r01": ["C71"]}`, and `--cases` for the case pages. The runner calls
  no model.

## Re-keyed to list 787f0af6c (131 lines)

Done from the list's wording. r01 and m01 model answers had been seen by
then; no key was set from them, except that overlap (C127) is not counted
on master sheets, whose frames caught a floating bar mid-scroll. Rejected
and refused work counts as caught when anything stops it. The first eye
run (list 42c36cc9f, two pieces) was stopped and is void.

## Were the lines that stopped the first master true of its picture?

17 lines, judged by eye: 11 true of the picture, 3 false (a pair of small
pictures read as filler tiles, small codes read as tiny text, a floating
bar in a scrolled frame read as overlap), 3 matters of judgement. So the
list, more than the reader, was at fault; the new list frees some.

## Second round: what passes

- Pass: every rejected piece stopped, and no held-out good one stopped. A
  miss is reported as a miss with the piece's name, never argued away.
- The 12 master sheets are no longer blind: the builders were told which
  lines are true of them (`true-on-good.md`).
- Ten held-out good cases, from the other 42, stand in. Their answers are
  untracked until the run is over (`--extra <dir>`); sha256 of the file
  held back: 432a97bae885bae5934df9ec81b33ea6
  94fbc364483ecbec170486256b07395a
- No pair sheet shown beside a piece may be of the same site.
- First three rejected (r06, r08, r09) and three held-out good ones.

## The owner's words, piece by piece

The reasons the block gives should agree with these by meaning.

| Pieces | His words |
|---|---|
| r01 to r04 | "The pictures are horrible. 1 out of 10 for me" (4iy) |
| r05, r06 | "3 out of 10" (4jl) |
| r07 | "Why the people in the picture looks fake?" (4zi) |
| r08, r09 | "the screenshot from app looks very cheap" (5ce) |
| r10, r11 | "way too far from my standard" (5cf) |
| r12 to r14 | "we dont use such cheap quality" (5ad) |

## Pass mark for the next runs (written before any of them)

- Every piece the owner rejected is stopped, and the reason given agrees
  by meaning with his words: r01 to r04 the drawn pictures are poor; r05,
  r06 the page is weak (small flat screens, no imagery); r07 the people
  look fake; r08, r09 the app screenshot itself looks cheap, so the
  screenshot must be named, not only the designs inside it; r10, r11 far
  below the standard as an app screen; r12 to r14 cheap quality.
- A stop for another reason is reported as a miss of the reason.
- No blind good piece is stopped. The blind seven are used once, at the
  end. h01x, h03x, h06x are open now and are practice pieces, with m01,
  m03, m04, m06, m07, m09 and m12.
- f01 to f05 are reported and not counted.
- A practice run costs at most 10 USD, then a report before the blind run.

## Pieces at rest

`rest.json` lists the screens cut for each piece: first screen, then
settled sections, 1440 and 390 wide, no mid-scroll frame, folder names
that say nothing. Two widths of one page are one piece (r03 in r01, r06
in r05, r09 in r08). Build: `node tools/clean-pool-exam-rest.mjs`, then
run the eye with `--rest <dir>`. A rejected piece has only the views that
exist of it. The blind list is untracked; its sha256:
030cef78e27fc97ff652b3b403848550
763c0a7b655c722660756b3f01ba65ff
