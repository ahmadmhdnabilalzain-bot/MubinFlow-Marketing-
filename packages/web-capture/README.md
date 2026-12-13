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
close button, and the manifest says it was there. Everything read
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

Library: `playwright-core` 1.63.0 (Apache-2.0) only.
