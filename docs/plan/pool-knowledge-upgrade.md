# Knowledge upgrade plan: how agents meet references (LEDGER 4vn)

Written after the door split passed its live A/B. Every unit below is
sized for one Sonnet worker. Costs use the seat prices of
`tools/lib/seat-cost.mjs` (Sonnet USD 4 and Opus USD 10 per million
tokens written, a tenth of that read from the cache) and about 1,600
tokens for one picture of up to 1,568 pixels on its long side.

## Where references stand today

- 83 studied references with captured pictures are listed in
  `org/visual-evidence.json`, each with its sectors; the pictures are
  held by hash outside this repository (4mg, 4nx).
- A reviewer or judge of a visual piece is shown the piece's own
  pictures in the message (`tools/lib/seat-eyes.mjs`).
- Reference videos are described in words by Gemini Flash, on demand,
  for the order's sector only, once each (4or, 4pf, 4ud); no Claude
  call receives frames cut from a video (4ox).
- A maker meets references as written guidelines and studies that
  retrieval places in the message; it is not shown reference pictures.

## The three ways, compared

- **Pictures to a vision model.** USD 0.006 (Sonnet) or 0.016 (Opus)
  a picture, in the message, never cached. Highest effect on judging:
  the eye compares the piece and the reference.
- **A written study a reference.** About 1,200 tokens a study: USD
  0.005 in the message, USD 0.0005 once cached. High effect on making:
  it says why a reference works, aspect by aspect.
- **A mix.** Studies always, pictures only where an eye decides. The
  best value; the ranking below follows it.

A written study costs about USD 0.16 once (Opus reads eight pictures and
writes 900 words), so the whole list costs about USD 13 once.

## Units, ranked by quality gained for the cost

1. **Reference study sheets.** One written study a reference and
   aspect (the 15 aspects of 4nu), made once by the Opus seat from the
   captured pictures, stored by sha256 like the motion notes, carrying
   kind and sector (4oq). Done when every listed reference has a sheet
   and a test fails on one without. Cost: about USD 13 once; USD 0.005
   a sheet a call.
2. **Sheets in retrieval.** The retrieval seat returns at most three
   sheets of the order's kind, sector and aspect to a maker. Done when
   the retrieval evaluation shows a sheet in the first five passages
   for each visual playbook. Cost a call: about USD 0.015.
3. **Reference pictures beside the piece, for the judge.** The judge
   and the reviewer of a visual piece also see two reference pictures
   of the same kind and sector. Done when a live judged pair names a
   reference by what is in its picture. Cost: about USD 0.03 a judge
   call. Runs only where judging is open.
4. **One hero picture at the concept step.** The maker of a concept
   sees the first screen of the two strongest references of the
   sector; every later step works from sheets. Done when a live
   concept run is filed with and without. Cost: USD 0.013 a call.
5. **Motion digests.** Each motion note gains a 150 word digest for
   makers; the full note stays for the judge. No new video is
   described (4pf). Done when a test holds digest and note together.
6. **Card fidelity check.** A check that compares each rule card with
   its ledger entry and fails when an entry with several rule clauses
   has one card. Done when the planted case fails.
7. **Superseded-rule check.** A check that fails when a card states
   what a later entry replaced. Done when the planted case fails.
8. **Token-true door sizes.** Audit check 8 counts four characters a
   token; live calls measured about 1.6 times that. Measure each
   door's real tokens once by a seat call and hold the ceilings to it.
9. **Retrieval budget.** Twelve passages (about 25,000 characters)
   ride uncached in every message and set the warm cache share near
   91 per cent on the smallest doors. Measure recall at eight
   passages with `org/retrieval-eval.json`; keep the smaller budget
   only if recall holds. Saves about USD 0.016 a Sonnet call.
10. **Door diet by use.** Log which carried-whole rule files a seat's
    answer cites over a week of orders; move files no call cites from
    carried whole to retrieved, one service at a time, each move
    proven by the split A/B's method.
11. **Fixed A/B briefs.** Six invented UAE briefs kept as fixtures, so
    every later door change is judged on the same six.
12. **Cache warm-up at order start.** One short seat call when an
    order is paid writes the service prefix for each model the order
    uses, so the first maker call is warm. Cost: the cold write the
    first call would pay anyway; gain: time.

## Order of work

Units 1 and 2 first (they give makers what they lack), then 6 and 7
(they guard tonight's split), then 3 and 4 once judging is open, then
8 to 12.
