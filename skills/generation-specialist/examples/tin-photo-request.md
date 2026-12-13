# Example: a photo request, a clock and a money table (invented)

Client Rawaq Coffee, roast "Sabah" in a printed tin (invented). Slot in
36 hours. On hand: three phone photographs, 1600 by 1200: the front (a
window reflection across the lid), a three-quarter view, and a side with
the label cut by the frame edge. The back panel (ingredients, roast date,
barcode) and the base were never photographed. Reserve USD 45.00 with a
15 per cent hold inside it. Method:
[photo request and clock](../playbooks/photo-request-and-clock.md).

## Side status (method: one row per side the camera will show)

| Side | Status | Action |
|------|--------|--------|
| front | glared on the lid | new photograph |
| three-quarter | seen, sharp | keep, 1600 px, soft |
| side | label cropped | new photograph |
| back panel | never photographed | new photograph, plus the file |
| lid top, base | never photographed | new photographs |

## What we make and do not make

- Made: steam, bean pour, light-sweep and counter plates with no tin.
- Composited by the compositor: the real tin, from the new photographs.
- Not made: the back panel text, barcode or roast date (the printer's
  vector file is the source, asked for in the same message), a turn
  before four sides exist, any lettering in the film.

## Clock (36 hours; method: back from the slot, 2 hours reserve)

| Hour | Step | Owner |
|------|------|-------|
| 3 | request and vector file asked for | generation specialist |
| 14 | photographs in | client |
| 26 | plates made | generation specialist |
| 34 | composite and review done | compositor, `quality-reviewer` |
| 36 | slot; hours 34 to 36 are the reserve | |

## Money table (USD; method: made seconds x price x attempts)

Prices are table figures, 2026-12-11, `[provisional]` until the host
estimates each request. Plates are 1080p at 0.20 a second; gate stills
0.40 each. Made seconds are the cut plus 1 s handles each end.

| Row | Made s | Price | First pass | Attempts | Worst case |
|-----|--------|-------|-----------|----------|-----------|
| P1 steam | 6 | 0.20 | 1.20 | 2 | 2.40 |
| P2 bean pour | 6 | 0.20 | 1.20 | 2 | 2.40 |
| P3 light sweep | 6 | 0.20 | 1.20 | 2 | 2.40 |
| P4 counter wide | 6 | 0.20 | 1.20 | 2 | 2.40 |
| P5 cup macro | 8 | 0.20 | 1.60 | 2 | 3.20 |
| 5 gate stills | n/a | 0.40 | 2.00 | 2 | 4.00 |
| Sum | | | 8.40 | | 16.80 |

Spend limit 45.00 / 1.15 = 39.13, hold 45.00 - 39.13 = 5.87. Worst case
16.80 is under the limit, with 22.33 left (16.80 x 1.15 = 19.32 against
45.00). Said plainly: most of the reserve is unspent. Beside it, not
generation spend: the photographer and the compositor's hours, the
client's and the compositor's lines.

## To the agency

The model will not fill in the back panel to "look complete": the text is
type and numbers from the printer's file, never drawn pixels. No upscale
to 4K without a written brief.
