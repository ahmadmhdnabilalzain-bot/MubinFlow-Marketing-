# Regression and change review: what moved since the last pass

Read when a piece comes back after a change (a client edit, a re-render, a
new language, a platform resize) and the question is how much to look at
again. A full re-review is slow and a skim misses side effects. This file
sets the diff, the impact map and the re-test rule. Verified: 2026-12-14.

Tags: [S#] source; [judgment] pack rule; [run here] executed on this host
(FFmpeg 6.1.1, Python).

## What was read and run

- Regression testing, traceability and impact in the ISTQB glossary [S7503];
  re-read 2026-12-14: regression testing is re-testing after a change to
  show no defect was introduced or uncovered in unchanged areas, done when
  the item or its environment changes [S21006]. The video and image filters
  from the FFmpeg filter manual [S6800] (already read in the measured QC
  unit).
- Run here: two edits of one 640 by 360 frame, compared with `ssim` and
  `psnr`. A small box of 100 by 30 pixels, painted red, changed 1.2 per
  cent of the bytes and scored SSIM 0.986 and PSNR 20.0 dB. A brightness
  lift of 0.02, which no eye will find, changed 89 per cent of the bytes
  and scored SSIM 0.56 and PSNR 41.8 dB [run here]. So no single score
  says "visible".

## 1. The change list comes first

Rule: before any look, write the change list: what the maker says changed,
and what the diff says changed. They differ more often than they agree.

1. Take the signed previous version (the baseline) and the new one.
2. Make the diff the right way for the kind of work:
   - Text: a plain diff of the text, by line and by word, in each language.
   - Picture: a difference image (`blend=all_mode=difference`), a count of
     changed pixels, and a side-by-side at 100 per cent of the changed
     region.
   - Film: a shot list diff (cuts added, removed, moved, retimed), then
     frame stats on changed shots only, then a full watch of the changed
     shots plus the cut before and after each.
   - Page: the build id, the changed templates, a visual regression run on
     the pages that use them ([web QA](../measured-qc/web-qa.md)).
3. List every difference the maker did not name. Each is a question for
   the maker, never a finding yet.

Done when: the change list has two columns, "stated" and "found", and the
third list, "found, not stated", is empty or each row has an answer.

Trap: trusting the cover note. "Only the headline changed" is a claim; the
diff is the evidence.

## 2. The impact map

A change reaches further than its place. Ask, for each change, what it
touches [S7503]:

- Same place, same words in another asset: a corrected price in the hero
  is also in the story, the banner, the video end card and the email.
- Same component: a font or colour token changed once changes every use.
- Same time: a cut moved shifts the sound, the caption timing and the
  end-card timing after it.
- Same language twin: a changed English line needs its Arabic line
  re-read, and the reverse ([back-translation](back-translation-panel.md)).
- Same claim: a changed figure goes to the claims record
  ([claim substantiation](claim-substantiation.md)).

Rule: write the impact map as a table of change, places touched, check to
rerun. Done when each touched place has its check named.

## 3. The re-test rule

- Rerun in full every check on the changed items and everything the map
  names.
- Rerun a sample of the rest, drawn at random and always including the
  critical rows (price, name, phone, legal line, label): one in four
  untouched items is a starting point [judgment].
- Rerun everything when the change is global (a new template, a new
  colour profile, a new encode, a new font), when the maker could not say
  what changed, or when the last pass was returned for a critical.
- Never carry a pass across a change of render: a pass on the previous
  file says nothing about this file's bytes.

Depart when: the previous pass was itself thin (a quick glance). Then the
baseline is not a baseline and the change review becomes a full review.

## 4. Reading a score of change

- A diff score says how much changed, not whether it matters. A 1 per cent
  changed area can be the price; an 89 per cent area can be invisible
  [run here]. Look at where.
- For a re-encode or resize with no content change, use the metrics file
  ([video metrics](../measured-qc/video-metrics.md)) and read the
  minimum, not the mean.
- Set a floor from the baseline pair of the same pipeline (a render of the
  same file twice) before using a score as a stop: if two renders of one
  source differ by SSIM 0.999, a drop to 0.99 is real; if they differ by
  0.97, the metric cannot see change [judgment].

## 5. The record

Write per round: version ids, the two-column change list, the impact map,
the checks rerun and their results, and what was carried over unchanged
and why. A round with an unchanged carry-over and no reason is an
incomplete round. Each defect found in a regression round gets a tag
"regression" in the defect log, which counts later
([defect root cause](defect-root-cause.md)).

## 6. Choosing

- **A client edit of one line or one price:** text diff, impact map across
  assets, rerun the touched checks and the critical rows. Fits a
  last-minute AED price change.
- **A re-render after a template or colour change:** treat as global; full
  review of a sample from every template, plus every hero.
- **A new language edition of a signed English piece:** a full review of
  the new edition; the English is the baseline only for structure and
  claims.
- **A platform resize or re-encode with no content change:** metrics and
  an eye pass on the worst frames; no copy re-read unless text was
  re-rendered.
- Rejected here: "approve the diff only". It misses the side effects the
  impact map exists to find (a changed token, a moved cut).
