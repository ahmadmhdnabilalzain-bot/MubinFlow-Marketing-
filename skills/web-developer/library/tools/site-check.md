# `site_check`: the mechanical checks

Verified: 2026-12-15 against the contract, the tool host and the
checker package.

Use it on your own preview, or on the client's own site, to run the
mechanical checks of the web never list and the minimum bar, at the
widths you ask, with pictures shown to you. The web developer and the
quality reviewer may call it. A mechanical pass is necessary, never
enough: look at every picture against the never list before you say a
page is done.

## The ask

Exactly one target:

- `preview`: an id from `site_workspace` (`pv_` and 24 hex digits).
  Add `path` (starts with `/`, no `//`, no `\`, no spaces) for a
  page inside it; `/` if unset.
- `address`: a page of the client's own site, or a link the client
  gave at intake. `path` is not allowed with `address`: the address
  holds its page.

Both, or neither, is refused.

- `lang`: `en` (default) or `ar`. The `arabic` check runs only with
  `ar`, and fails if the page is not right to left: pass the Arabic
  page's path.
- `widths`: any of 320, 375, 414, 768, 1024, 1280, 1440, 1920; all
  eight by default. Never-list item L8 names all eight, so check all
  eight before you call a page done.
- The standard widths are 320, 390, 768, 1024, 1440, 1920 and a phone
  held sideways. These `widths` lack 390 and sideways: take 390 with
  `web_capture` `phoneOnly`, and report sideways as not checked.
- `film`: `{ references? }`. Also films the page, and up to three
  public `https` reference pages, see below.

## Counts and time

12 checks a task, failed ones counted; one check takes at most 240
seconds. Check the widths you need, then once at all eight.

## What the answer holds

`target` (`preview` or `own-site`), `address`, `lang`, `widths`,
`checks`, `pictures` (the first screen at each width), `frames` (scroll
frames), `films`, `notes`. Each check is `{ id, status, evidence,
never }`: `PASS`, `FAIL` or `INFO` (INFO never fails a page), and the
never-list items it serves.

| id | what it measures | serves |
| --- | --- | --- |
| `voids` | the largest empty area when scrolling (limit 1/3) | L7 |
| `font sizes` | distinct sizes in use (most 7) | the bar |
| `type ratio` | display to body size, guide 4:1 (INFO) | S5 |
| `overflow` | sideways scroll at any stop | L8 |
| `states` | controls change on hover and focus | M2, T2 |
| `covered controls` | a control with another over its centre | L7 |
| `placeholders` | stand-in copy left on the page | I4 |
| `first frame` | panel cover of the first screen (limit 15%) | L8, T5 |
| `arabic` | real Arabic faces and no reordered runs (`lang: ar`) | C6 |
| `timing` | LCP and CLS, one lab reading (INFO) | L8, T5, M6 |
| `keyboard` | tab order, focus, name and role | T2 |
| `a11y` | the page's own accessibility sweep | T2, I4 |
| `reduced motion` | the reduced-motion form | M5 |
| `film-gpu` | with `film`: films drawn on a real GPU | none |

Read `evidence`: it names the width and the place. Fix the cause,
build, take a new preview, check again.

## Films

With `film`, the page is filmed at 1440 by 900 and 390 by 844, each
reference at 1440 by 900; 12 seconds and 8 stills each. A task may
make 24 films; a check with two page films and `r` references uses
`2 + r`. A preview is packed as a gzip tar for filming and the pack
may hold at most 8,000,000 bytes. `film-gpu` is PASS only when every
film asked was made and drawn by the GPU. Otherwise FAIL, and `notes`
says why: `too-big` (lighten the page), no studio configured, the
task's films used, a reference that is not a public `https` page, or a
software renderer named in the evidence. A failed `film-gpu` is not a
failed page: report "not filmed" and why, and never pass it.

The films and stills are the client's files; the answer gives their
references and they are shown to you.

## Refusals

- `not-your-document`: you are not allowed this tool. Next: stop.
- `site-refused`: an address is not the client's own, or a path left the
  preview. Next: use a preview or the client's own address.
- `no-such-document`: the preview is none. Next: build and preview again.
- `other-client`: the preview is another's. Next: stop; report.
- `not-ready`: the preview is not built. Next: build and preview.
- `over-quota`: 12 checks used. Next: stop; report what was checked.
- `not-connected`: previews are not connected. Next: report "not checked".
- `internal`: the check did not finish, or its answer was not whole. Next:
  once more; then report.
- `facts-unreadable`, `store-failed`: the host failed. Next: once more; then
  report.
