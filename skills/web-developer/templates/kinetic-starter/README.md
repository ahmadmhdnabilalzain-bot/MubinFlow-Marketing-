# Kinetic starter

A one-page studio site built on kinetic type: a full-screen type wall
with a pointer lens, line-by-line reveals, velocity-reactive marquee
rows, a lead-and-side work layout and a large closing link. Read the
recipe `library/craft/cap-kinetic.md` first; this folder is the code it
describes.

This starter is a ground, not the depth of a brand website (`LEDGER.md`
5bb): such a site also carries live 3D, film or 3D made in advance.

## Use it

Copy the folder into the client's workspace with `site_workspace`, then
keep only the plumbing; layout, type and story are the client's own
(4tj). Edit:

- Copy: `index.html` (every `REPLACE:` marker) and the phrases in
  `src/wall.js`. Keep British spelling, write real words, no filler.
- Tokens: the colour and font variables at the top of `src/css/base.css`
  (`--ink`, `--cream`, `--tomato`, `--blue`, `--pink`, `--lime`, fonts).
  Give each band its own ground; do not leave one flat colour.
- Images: create `public/assets/generated/` if missing. The two slots
  in `index.html` read `assets/generated/work-lead` and `work-two`.
  Fill them with `media_make` from the prompts in `jobs.json`
  (rewrite each `REPLACE:` prompt for the client, same
  `{id, prompt, width, height, seed}` shape). Output goes in
  `public/assets/generated/` and stays out of git. Never draw shapes as
  stand-ins; an empty slot is a dark box until the real image exists.
- Check with `site_check` at every width of the list (320, 390, 768, 1024, 1440,
  1920 px and a phone held sideways), including 320, and with reduced motion on.

## Files

- `src/lib/`: `env` (flags), `loop` (one clock for scroll reads and every
  animation), `split` (words to masked lines, re-split on width),
  `reveal` (Motion line reveal), `marquee` (velocity-reactive rows).
- `src/wall.js`: the two-layer type wall and its lens.
- `src/css/`: `base` (tokens, bar, grain), `wall`, `sections`, `fonts`.
- `public/fonts/`: Fraunces and Roboto Flex variable fonts (OFL, see
  `LICENCE.md`).

Versions are pinned exactly (motion 15.0.2, vite 8.4.3).
No GSAP. `innerHTML` is used only on the fixed phrase list in
`src/wall.js`; never put client or visitor text through it.
