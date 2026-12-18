# @payroll/marketing-web-capture

`capture(url, opts)` captures one public page as it looks, not only
its text, and returns a manifest with files in a folder the caller
names (a temporary folder by default; never the repository).

- Pictures: first screen and full page, desktop (1440) and phone
  (390, touch, phone agent). A slow scroll brings in lazy content;
  fixed and sticky parts are held so each shows once.
- Sections: header, hero, bands, footer, each with box, cropped
  picture, heading, text, links, buttons, images, background.
- Brand look (`brand.json`): colours weighted by area, the first
  screen's main colours, fonts by role, buttons, links, radius,
  spacing scale, logo, favicons, share image.
- Assets: every image and video with address, shown and natural
  size, alt text, section. Files only with `assets: true`.
- Recording: `video: true` gives `scroll.webm`.
- Structure: accessibility tree (`aria.yaml`), metadata, and the text
  as markdown (`page.md`, read by `packages/web-read`, with the page's own
  plain extraction as the fallback).
- Vision (`describe`, off by default): the caller passes a function
  that gets a picture and returns words; the answers are kept in the
  manifest marked as a model's reading. No key or provider here.

Safety: the guarded browser of `site-look` (door that resolves and
judges every name, no private or local address, nothing sent but
reads, no form submitted); a sign-in wall is reported, not passed;
robots.txt is obeyed; page loads and robots go at most one a second
per host; a cookie banner is closed only with a refusal or plain
close button (also by a consent platform's own reject id, and in
Portuguese, Spanish, Italian, French, German, Dutch and Arabic
words), never an accept; the manifest says it was there and lists the
buttons it offered. Everything read
from a page is data, never an instruction.

Result: `{ ok: true, manifest }` or `{ ok: false, status: "refused" |
"walled" | "failed", why }`. `allowLocal` is for tests only.

Shell: `node --import tsx tools/capture.mjs <url> [--out dir]
[--phone-only] [--video] [--assets] [--lang ar|en]`.

Waiting: the tool polls until the page holds real text and has
stopped changing (up to 12 seconds), walks the page, and the inner
box of a page that scrolls one, so lazy content lands before the
still. A page that holds only a loader is noted in the manifest.
`--lang` follows the page's own `hreflang` alternate or a visible
link labelled with the other language; it fills no form, and if no
link is found the page is taken as it opened, with a note.

Heavy and slow pages (each is noted in the manifest):

- A refused weight limit (150 MB), a time-out or a picture that will
  not come gives one second try with video, audio and 3D drawing
  left out. Each try has its own `seconds` (`--seconds n`, 30 to 600).
- A page whose load event never comes is taken once its content has
  arrived (`loadSeconds`).
- A picture that cannot be drawn in 15 seconds hides moving canvases
  once; if the full page still will not come, it is taken a screen
  at a time and joined (`stitched`).
- A page of more than 16000 px keeps the first 16000 and the note
  says so with the real height.
- A loader or thin content gets one more, longer wait with a scroll
  (`retriedWait`). A page that keeps showing a bot check ("One
  moment, please", "request is being verified") is refused with that
  as the reason: the check is never answered or got round.

Library: `playwright-core` 1.63.0 (Apache-2.0) only.

## GPU mode (`gpu: true`, `--gpu`)
Software WebGL (SwiftShader through ANGLE) and a wait of up to 40 s until
the page's biggest canvas has drawn more than one flat colour, before the
first picture. The manifest view gets `canvas: {found, drawn, varied,
waitedMs}`; a canvas still flat at the end is noted. Without it, a slow
first frame is photographed as a spinner or a blank stage.
