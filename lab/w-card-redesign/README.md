# Card page redesign (4ns, 4nk, 4nh): pictures for lead review

Run on 2026-12-17. Nothing here claims a result: the lead judges by eye.

## Pictures

- `side-by-side/blinq-en.png`, `blinq-ar.png` - ours beside a crop of the
  blinq.me product-page phone mockup.
- `side-by-side/hihello-en.png`, `hihello-ar.png` - the same, hihello.com.
- `side-by-side/popl-en.png`, `popl-ar.png` - the same, popl.co.
- `side-by-side/three-samples-light.png`, `three-samples-dark.png` - three
  made-up clients of different sectors (contracting, clinic, cafe),
  English and Arabic.
- `shots/<client>-<lang>-<light|dark>[-share].png` - every page at 390 px;
  `-share` has the share sheet (the QR) open. `shots/*.html` are the pages.

The rivals' real card pages sit behind accounts, so the references are the
phone mockups on their public product pages (`rivals/`, captured with
`tools/capture.mjs --phone-only`). linktr.ee refused the capture
(robots.txt) and was left out. The sample photo is a drawn placeholder.

## What we looked at in the rivals (copied nothing)

Photo-led header with the name over a soft curve; one accent colour; the
QR is a secondary sheet, not the page; save and share pinned at the foot;
rounded detail cards with small icons.

## Live run

`live-run/run.txt`: `scripts/live-cards.ts` builds the whole kit for three
clients through `buildBusinessKit` (55 checks each, none failing) and files
the card pages. Planted faults and their failures: `planted/planted-faults.txt`.
No paid model call is made by this unit (cost: 0).

Regenerate: `pnpm --filter @payroll/marketing-business-kit exec tsx
scripts/shots.ts ../../lab/w-card-redesign/shots` then `python3 compose.py`.
