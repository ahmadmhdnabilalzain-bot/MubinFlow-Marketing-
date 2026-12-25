# The entry check of the clean pool (5cs): live run, 24 December

Commands run with the real tool on a copy of this repository's pool (118
files, 54 of them cases). Outputs are as printed, cut to the line that
matters. No file of the real pool was changed.

## The first rows

`status`: files 118, rows 118, tried 7, used 0, read 36, served 0.

- tried: rules, blacklist (websites-run6.md), finder
  (websites-finder-run2.md), how-to-think (how-to-concepts.md),
  how-to-build and how-to-move (how-to-sources.md), pictures.json
  (store.md).
- used: none. No filed job output with a named looker exists.
- read: the cases of lanes a, d, e and f. Lanes b and c changed after
  their second read, so their rows say not read.
- writers: from the sessions in the commit trailers.

`check --draft` on the pool as it stands (base 24f359b05) fails with 7
faults, none about a record: how-to-build (300 lines), how-to-think (288)
and how-to-move (177) are over 150, and four lines in finder.md,
how-to-build.md and how-to-think.md are over 80. The split of 5ct has to
remove them. `check` without `--draft` gives 125 faults.

## Five attempts to cheat

| Attempt | What the tool said |
|---|---|
| Row of blacklist.md copied to a copy of | rules2.md: changed since its |
| rules.md | row |
| Empty file as the tried proof | add: tried proof is empty |
| A line added to rules.md afterwards | check: changed since its row |
| then `add` with no writer | add: name the writer |
| then `add` with the old run | add: tried proof is for older text |
| then `add` empty, then the old run | the same refusal |
| The writer as second reader | add: the writer is its own reader |
| rules.md moved to standard/, by hand | check: no row; a row for no file |
| then `add` | row carried; both faults gone |

## The served set

One full row (finder.md: run, a stand-in job output naming it, a looker,
a second reader) on the copy: `servedFiles()` returned that one path.

## Time

`check --draft`: 0.06 s.

## The lead's rulings, same day

- A proof now carries its session and commit, read from git by `add` and
  asked of git again by every check. On the real pool all 7 tried proofs
  hold. Refused in tests: another session, an unknown commit, a commit the
  file does not stand in, a proof rewritten since, an uncommitted proof.
- `loadSheets` passes the same gate. Live on the real pool: rivian (lane b,
  not read) was refused as not admitted; zentry passed the gate and stopped
  at the next step, no sheet store being configured here.
- Draft mode serves tried files and read cases: `status` gives served 0,
  servedDraft 43.

## Tests

`node --import tsx --test tools/clean-pool*.test.mjs
tools/review-clean-pool-tools.test.mjs tools/video-paths.test.mjs`: 96
pass. Of the first build's refusals, each was removed from the code in turn
(19 removals) and a test failed every time.

## Serving without git (lead's ruling, same day)

- `check` (npm run check, CI, push) proves proofs, sessions and commits.
  `servedFiles()` and `loadSheets` compare the file's sha256 with its row
  and read the row only; they open no proof and ask git nothing.
- Live on a copy of the real pool with no `.git` and no `docs/`:
  `servedFiles(copy, {draft: true})` gave 61 paths, the same count as in
  the repository. Tests cover a changed file being refused there.
- `node --import tsx --test tools/clean-pool*.test.mjs`: 74 pass.

## The pool split into folders (merge of 7785be52a)

- `add` carried the one unchanged moved page (standard.md to
  standard/cases-share.md). The pages that were split or edited lost their
  `tried` records: their text changed, and none was invented.
- Every new page has a row naming its writers from git, nothing more.
- A CSS property now counts as a claim only when set on `:root`: two
  recipes setting one element's state differently are not two claims.
- 13 lines over 80 characters in the split pages were wrapped.
- `status`: files 170, rows 170, tried 1, read 54, served 0, servedDraft
  55: the 54 cases and pictures.json. No rule or how-to page is served
  until a run of it is filed.

## A split page keeps its tried record (lead's ruling, same day)

- `add <page> --from <commit>:<path>` carries the record. `check` asks git:
  that page had that run filed at that commit, and every line of the new
  page stands in it. Excepted: the title, lines that only point to pages,
  page names inside a line, and a line wrapped with its words untouched.
- Live, from 867732e09: tried rose from 1 to 33 files, servedDraft from 55
  to 87. Refused: the blacklist pages holding newer entries, and pages with
  an edited line (scroll-scene, concept index, story, finder).
- `list` writes `docs/verification/clean-pool/pages.md`, one line a file.

## Joined with the shape branch at 14a0964ad

- A page in `websites/pictures/` is a file of the pool; what `.gitignore`
  keeps out there (the fetched pictures) is not. Before, the whole folder
  was skipped, so a page filed there would have been checked by nothing.
- `status`: files 165, rows 165, tried 32, read 54, served 0, servedDraft
  86. Blacklist pages the shape worker reworded are untried.

## The five branches joined

- f66df096a, e48c99a48, 24a2c2077, fec337987 and 013d7354a (the words
  branch's later tip, links mended). No flat page is left (5cx).
- Raise's edits to `motion/arrival.md` are in `motion/panels.md`.
- Register: a record is kept only where the file's hash still matches.
  Files 216, tried 50, read 51, served in draft 101.
- A backticked value with `;` is a CSS snippet, not a setting.

## "used" records itself

- The door calls `noteOpened(jobDir, { root, artifact, seat, files })`.
- Acceptance is read from the flow's order file: a flow-made work (a make
  record with its stamp) that another seat marked `approved`. A later
  `changes-asked` undoes it; only the accepted attempt's openings count.
- `node tools/clean-pool-entry.mjs uses <order.json> <jobDir>` files them
  in `uses.jsonl`: page, hash, two seat ids, a hashed job, a time. No
  other text, so no client name.
- A use holds only for the hash it was filed against.
- Limit, printed by `status`: it shows the page was opened and the work
  accepted, not that the page shaped the work.
- Not yet wired: the door does not call `noteOpened`, so used stays 0.
