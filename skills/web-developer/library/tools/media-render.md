# `media_render`: 3D shots as stills, film, model or frame set

Verified: 2026-12-24 against the contract and the tool host.

Use it to render a 3D shot for your landing page build. In a
`landing-page-build` task only the route `shot` is allowed; the other
routes are for the video and design makers. Nothing is bought,
published or sent. The shot text is on the
[shot source page](shot-source.md).

## The ask

`{ piece, route: "shot", source, mode, times? }`

- `piece`: the key of your own piece and task; a piece that is not
  yours is `not-your-task`.
- `source`: the shot as JSON text, 1 to 60,000 characters. `files`
  belong to the `scene` route only.
- `mode`:
  - `stills`: frames. `times` is required: 1 to 12 numbers, seconds
    into the shot (0 to 600). Frames come back as pictures.
  - `draft`: the whole shot as a film at half size, lightly sampled.
  - `final`: the whole shot as a film at full size.
  - `model`: a GLB file for the page, with `shot` only and no `times`.
  - `frames`: a scroll sequence's frame set, with `shot` only and no
    `times`. The shot runs at least 120 frames (5 s at 24 or more). It
    is rendered at the desk size and the phone's; `file` is one tar.
    Put it in the site with `workspace_import`, into `public/seq`, on
    the `cap-scrollseq-starter`. `frames` shows three to judge. A set
    where a floor edge or the subject reaches the top or a side is
    refused: frame it loosely on one plain ground.
- `times` with any mode but `stills` is refused.

A shot may run 60 seconds at most; the service also caps frames. A
longer one is refused in words naming the limit.

## Counts

| mode | one task | one piece, all tasks |
| --- | --- | --- |
| `stills` | 6 | 24 |
| `draft` | 3 | 12 |
| `final` | 2 | 6 |
| `model` | 3 | 9 |
| `frames` | 1 | 3 |

Six failed renders end a task's renders: the answer says to escalate
with reason `other` and not to ask again. A refused render uses one of
its mode's counts. The answer's `left` shows what remains of each.
Look at stills first, then a draft, then the final or the model; never
a final to find a fault a still would show.

## A model

`mode: "model"` exports a GLB of what the shot holds (not the floor or
the set). Over 500,000 triangles or 20 MB (20,971,520 bytes) it is
refused with `render-refused` and the file is dropped: lighten the
shot (fewer objects, smaller `count`) and render again. Textures are at
most 2048 pixels a side. The answer's `measures.model` holds `triangles`,
`materials`, `bytes`, `bounds` and `draco`: read `draco` and never say
it is compressed unless it is `true`. Load it with the plain
`GLTFLoader`, and `DRACOLoader` with its decoder files copied into the
page if `draco` is `true`. A modelled shot is authored 3D, not a stock
or generated file.

## What the answer means

`render` (the number), `left`, `frames` (`ref`, `atMs`), `contactSheet`,
`file`, `measures` (`framesWritten`, `jumpsAtMs`, `sizeBytes`,
`frameRate`, `lengthMs`, `blockedData`) and, for a final, `fileHash` and
`checks`. A `final` whose analysis was not stored comes back
`kept: false` and `renderAgain`: it is no final and cannot be cited;
render it again. The frames are shown to you: judge from them and
write "not checked" for what you did not see. A file you want on the
page goes in with `site_workspace` `import` (the `media` purpose).

## Refusals

- `not-your-task`: not your piece, or a route other than `shot`. Next: stop;
  report.
- `render-refused`: the shot is wrong, too long, or the model too big. Next:
  read the words; fix that field; render again.
- `over-quota`: a count or six failed renders. Next: judge from the frames you
  hold; escalate.
- `not-ready`: the piece is closed. Next: report.
- `not-connected`: no render service. Next: write "not rendered".
- `internal`: the answer was not whole; nothing kept. Next: once more; then
  report.
- `store-failed`, `facts-unreadable`: the host failed. Next: once more; then
  report.

For the words of `render-refused` about a shot's fields, see the list
at the end of the [shot page](shot-source.md).
