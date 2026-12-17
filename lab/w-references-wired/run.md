# w-references-wired live run, 2026-12-17 (LEDGER 4ny, 4nx)

Real tool (tools/floor-all.mjs, the floor beside the whole list), real
judge (the creative director's seat, Claude Opus 5.5 through
tools/lib/claude-ask.mjs and the usage gateway), real piece (the demo
atlas picture, kind card-page). Job INT-references-wired, cap USD 4.

## Before run A
No picture of lab/owner-captures/** and only the two list files of
lab/w-visual-evidence on this machine (a fresh checkout: held pictures
are never committed).

## Run A: references clone present (MF_REFERENCES_DIR default)
$ node --import tsx tools/floor-all.mjs --kind card-page \
    --job INT-references-wired --subject atlas \
    --ours packages/site-shaders/demo/atlas.jpg --out verdict.json
floor of the whole list card-page atlas: fail; ours 6.2; beside 6 references, not seen 1; summaries {"aesthetics":7.25,"usability":2,"originality":4} against best {"aesthetics":8,"usability":8,"originality":7}; cost USD 0.9149191999999999
  falls short: type 7 < 8
  falls short: colour 7 < 8
  falls short: layout 7 < 8
  falls short: clarity 2 < 8
  falls short: aesthetics 7.25 < 9
  falls short: usability 2 < 9
  falls short: originality 4 < 8
exit 3

After run A the card-page pictures the verdict named were on disk,
fetched by hash from the clone before the first paid call:
- lab/owner-captures: 12 files (of 39 held; the other 27 are not
  evidence of a card-page reference and were not fetched);
  `sha256sum -c lab/owner-captures/pictures.sha256`: 12 OK for the
  fetched ones.
- lab/w-visual-evidence shots: 49 files.
Usage lines in the job: 4 (the judge's calls, metered).
The verdict is in verdict.json; the judge's answers beside it.

## Run B: the local copies deleted again, references folder empty
All picture files of lab/owner-captures and lab/w-visual-evidence were
deleted (0 left), then MF_REFERENCES_DIR pointed at an empty folder:
$ MF_REFERENCES_DIR=<empty folder> node --import tsx tools/floor-all.mjs \
    --kind card-page ... (same arguments)
references missing: no references clone at <empty folder>; held pictures not
on disk: lab/w-visual-evidence/shots/brandcrowd.com/home-desktop-first.webp,
lab/w-visual-evidence/shots/brandcrowd.com/home-desktop-full.webp,
lab/w-visual-evidence/shots/brandcrowd.com/home-phone-first.webp,
lab/w-visual-evidence/shots/brandcrowd.com/home-phone-full.webp,
lab/w-visual-evidence/shots/brandcrowd.com/work-desktop-first.webp,
lab/w-visual-evidence/shots/brandcrowd.com/work-desktop-full.webp,
lab/w-visual-evidence/shots/brandcrowd.com/work-phone-first.webp,
lab/w-visual-evidence/shots/brandcrowd.com/work-phone-full.webp,
lab/w-visual-evidence/shots/blinq.me/home-desktop-first.webp,
lab/w-visual-evidence/shots/blinq.me/home-desktop-full.webp,
lab/w-visual-evidence/shots/blinq.me/home-phone-first.webp,
lab/w-visual-evidence/shots/blinq.me/home-phone-full.webp,
lab/w-visual-evidence/shots/blinq.me/work-desktop-first.webp,
lab/w-visual-evidence/shots/blinq.me/work-desktop-full.webp,
lab/w-visual-evidence/shots/blinq.me/work-phone-first.webp,
lab/w-visual-evidence/shots/blinq.me/work-phone-full.webp,
lab/w-visual-evidence/shots/hihello.com/home-desktop-first.webp,
lab/w-visual-evidence/shots/hihello.com/home-desktop-full.webp,
lab/w-visual-evidence/shots/hihello.com/home-phone-first.webp,
lab/w-visual-evidence/shots/hihello.com/home-phone-full.webp,
lab/w-visual-evidence/shots/hihello.com/work-desktop-first.webp,
lab/w-visual-evidence/shots/hihello.com/work-desktop-full.webp,
lab/w-visual-evidence/shots/hihello.com/work-phone-first.webp,
lab/w-visual-evidence/shots/hihello.com/work-phone-full.webp,
lab/w-visual-evidence/shots/skyne.com/home-desktop-first.webp,
lab/w-visual-evidence/shots/skyne.com/home-desktop-full.webp,
lab/w-visual-evidence/shots/skyne.com/home-phone-first.webp,
lab/w-visual-evidence/shots/skyne.com/home-phone-full.webp,
lab/w-visual-evidence/shots/skyne.com/work-desktop-first.webp,
lab/w-visual-evidence/shots/skyne.com/work-desktop-full.webp,
lab/w-visual-evidence/shots/skyne.com/work-phone-first.webp,
lab/w-visual-evidence/shots/skyne.com/work-phone-full.webp,
lab/owner-captures/skyne/home-desktop-first.webp,
lab/owner-captures/skyne/services-desktop-first.webp,
lab/owner-captures/skyne/services-desktop-full.webp,
lab/owner-captures/skyne/home-desktop-full.webp,
lab/owner-captures/skyne/work-desktop-first.webp,
lab/owner-captures/skyne/work-desktop-full.webp,
lab/owner-captures/skyne/home-phone-first.webp,
lab/owner-captures/skyne/services-phone-first.webp,
lab/owner-captures/skyne/home-phone-full.webp,
lab/owner-captures/skyne/work-phone-first.webp,
lab/owner-captures/skyne/work-phone-full.webp,
lab/owner-captures/skyne/services-phone-full.webp,
lab/w-visual-evidence/shots/marrow.red/home-desktop-first.webp,
lab/w-visual-evidence/shots/marrow.red/home-desktop-full.webp,
lab/w-visual-evidence/shots/marrow.red/home-phone-first.webp,
lab/w-visual-evidence/shots/marrow.red/home-phone-full.webp,
lab/w-visual-evidence/shots/marrow.red/work-desktop-first.webp,
lab/w-visual-evidence/shots/marrow.red/work-desktop-full.webp,
lab/w-visual-evidence/shots/marrow.red/work-phone-first.webp,
lab/w-visual-evidence/shots/marrow.red/work-phone-full.webp,
lab/w-visual-evidence/shots/aimstyle.com/home-desktop-first.webp,
lab/w-visual-evidence/shots/aimstyle.com/home-desktop-full.webp,
lab/w-visual-evidence/shots/aimstyle.com/home-phone-first.webp,
lab/w-visual-evidence/shots/aimstyle.com/home-phone-full.webp,
lab/w-visual-evidence/shots/aimstyle.com/work-desktop-first.webp,
lab/w-visual-evidence/shots/aimstyle.com/work-desktop-full.webp,
lab/w-visual-evidence/shots/aimstyle.com/work-phone-first.webp,
lab/w-visual-evidence/shots/aimstyle.com/work-phone-full.webp
exit 1

No verdict was written and no paid call was made: the job's usage file
still has 4 lines (run A: 4).
