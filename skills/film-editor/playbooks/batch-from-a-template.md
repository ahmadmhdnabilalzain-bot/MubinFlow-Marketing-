# Playbook: batch versions from a template

Verified: 2026-12-14

## Trigger

One locked hero film is to be made again for many rows of a sheet: a
sale, a menu, a range. The same cut, different names, prices, packshots,
languages and ratios. Number of files = rows x languages x ratios.

## Steps

1. Count the files and the time: rows x languages x ratios, times the
   render minutes a file takes, on one seat unless more run at once
   (say how many). 36 x 2 x 3 = 216 files; at 2 minutes a file that is 432
   minutes, 7.2 hours. Done when files, minutes and seats are written.
2. Fix the data fields: sku, name_ar, name_en, price, was_price, saving
   (computed, never typed), packshot_id (a real packshot), hold, ratio,
   language, version. The sheet's own saving column is a claim, not a
   field: compute it as 1 - price / was_price and query any difference.
3. Fix the file names: sku, language, ratio, version, in that order; no
   spaces; one name per file; the version rises on a re-render.
4. Compute the hold for each price card per row, in frames, from the
   [reading time](../frameworks/reading-time.md) rules: a title card at
   least 1.5 s plus 0.3 s a word; an end card its reading time (0.3 s
   plus 0.3 s a word Arabic, 0.25 English) plus 1 s, never under 2 s; a
   price or terms card the longer sum (characters / 17 + 2 s + 2 s).
   Compare
   with the template's card (frames from the first to the last). A row
   whose hold does not fit is held and sent to the `copywriter` to shorten
   the line, or the template gets a longer card in a new version. The
   hold is never shortened to fit.
5. Check every row's data against rules before rendering:
   - was_price equal to price: no saving badge;
   - price above was_price: a data error, held;
   - a saving that differs from the computed one: use the computed one and
     hold the row for the client's reference-price evidence through
     `compliance`;
   - a packshot made by generation: returned for the real packshot; the
     product is never generated; a generated hero is for mood only.
6. Build the rows that pass now, in the order of the sale's priority; hold
   the others and list them with the reason.
7. Check every file by machine, none sampled: frame count and rate, size
   per ratio (1080 x 1920, 1080 x 1080, 1080 x 1350), the price read back
   from the picture against the sheet, the safe zone per ratio, flashes,
   loudness (against the platform's delivery spec), a
   SHA-256 manifest and a per-file report. A failed file never ships.
8. Mark the Arabic lines `automated check` and send them through the
   `arabic-editor` and `gulf-reader` routes.
9. Tell the Director plainly: no person checks a tenth by eye; the report
   says what was measured and what was not; the client's authorised user
   releases.

## Failure modes

- Rendering every row as it is, bad data included.
- Using a generated packshot for a product.
- Fitting a card by shortening its hold.
- Saying all files are checked after a sample.

## Effort

Plan in an hour; the render time as step 1.

## Traps

- Typing the saving instead of computing it.
- A generated packshot: the product is never generated.
- A hold shortened to fit a long name.
- Spot-checking 216 files; the check is by machine on every file.

## Choosing

- **A timeline template** fits fewer than about ten versions of a layout
  with footage; **code-rendered video** (see [code-rendered
  video](../frameworks/code-rendered-video.md)) fits dozens of rows with
  a fixed layout and data in a sheet.
- **Hold the row** fits a price error, a missing real packshot or a hold
  that does not fit; **build now** fits the rows that pass, in the sale's
  priority order.
- **A longer card in a new template version** fits many rows too long;
  shortening the hold is the rejected alternative.
- **One seat** fits a batch of a few hours; more seats fit a batch whose
  render minutes exceed the window, said in step 1.
