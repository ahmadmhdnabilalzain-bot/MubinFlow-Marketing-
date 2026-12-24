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

## Re-keyed to list 469f2c402 (132 lines)

Done from the list's wording. r01 and m01 model answers had been seen by
then; no key was set from them, except that overlap (C128) is not counted
on master sheets, whose frames caught a floating bar mid-scroll. Rejected
and refused work counts as caught when anything stops it. The first eye
run (list 42c36cc9f, two pieces) was stopped and is void.

## Were the lines that stopped the first master true of its picture?

17 lines, judged by eye: 11 true of the picture, 3 false (a pair of small
pictures read as filler tiles, small codes read as tiny text, a floating
bar in a scrolled frame read as overlap), 3 matters of judgement. So the
list, more than the reader, was at fault; the new list frees some.
