# `site_look`: see one page, with measured facts

Verified: 2026-12-15 against the contract and the tool host.

Use it to see one page of the client's own site, or your own preview,
as a visitor does, with facts measured in it. It types nothing, logs in
to nothing, sends no form and keeps no cookie.

## The ask

`{ address, view, widths? }`

- `address`: the client's own site page, a link the client gave at
  intake, or a preview id (`pv_...`, with an optional path). A preview
  is counted as the client's own. A rival's own website is looked at
  only where a signed research dossier or competitor watch names it;
  that is not your work. A social platform's page only where the
  client gave the link. Private and local addresses are refused.
- `view`: `desktop` or `mobile`. Required.
- `widths`: optional, any of 320, 390, 768, 844 (a phone held sideways), 1024,
  1440, 1920. Each gives one more picture of the top of the page and says
  whether the page scrolls sideways there (`overflowX`).

## Limits

- 120 looks a task at the client's pages and 30 at rivals, counted
  apart. A failed look counts. `left` in the answer shows what remains.
- 45 seconds a look. Up to four pictures: the top and up to three
  screens further down, each at most 1.5 MB.
- A page behind a sign-in is not read: write "not seen: behind a
  sign-in".

## What the answer holds

`address`, `whose`, `look`, `left`, `view`, `pictures` (`ref`,
`fromTop`, `part`), `pageHeightPx`, `widthPictures` and `facts`. Each
fact is `{ measured: true, value }` or `{ measured: false, why }`:

page (status, title, description, language, direction), headings,
words, links, pictures (with and without alt text, shown and natural
width, weight), forms, buttons, structured data, marks (canonical,
robots, hreflang), sitemap, robots file, weight, timing, console
errors, fonts, colours.

A fact that could not be measured says so; never fill it in. A load
time is one lab reading from one machine. A fact too large to keep
whole is `measured: false` with "cut". Anything that could be a card
number is withheld.

## Refusals

- `site-refused`: not the client's own, not an allowed link, private or local,
  or the preview is none. Next: use a preview or the client's own address.
- `no-such-document`: no intake stored, so the own site is not known. Next:
  say "not seen"; report.
- `over-quota`: the looks of the task are used. Next: stop; report what was
  seen.
- `not-connected`: nothing was seen. Next: say "not seen".
- `internal`: the viewer failed or its answer was not whole. Next: once more;
  then report.
- `facts-unreadable`, `store-failed`: the host failed. Next: once more; then
  report.

When intake already read the page, use [`site_survey`](site-survey.md)
first: do not look again at what the host holds.
