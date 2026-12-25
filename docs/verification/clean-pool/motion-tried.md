# Tried: the motion tool pages

Run again on 24 December in Chromium 159 without a screen. Safari, Firefox
and a real phone were not used. Each demo is the page's recipe written as a
whole page, not pasted from it, unless a line says "word for word".

## How it was run (from `docs/verification/clean-pool/`)
- `motion-demos/`: `node build.mjs && node run.mjs`: 15 demos, each at 1440,
  390 and reduced motion. No page errors.
- `motion-demos/verbatim.mjs`: the CSS blocks of `springs.md` and
  `scroll-driven.md`, word for word. Sheet: `motion-sheets/verbatim.jpg`.
- `motion-moment/`: `node record.mjs`: 1440, 390, reduced motion, both
  widths. No errors, sideways 0.

## Page by page: what was seen
- choose: the weights and 390 frame times are read off the demos
  (`motion-sheets/cost.json`, measured the first time, not again today).
  The browser table is MDN's data, not run.
- product-states: re-recorded after the mid-change mend. Frames at nine
  scroll places, 1440 and 390, looked at: no two names together, buttons
  whole. Press gave "Basket 1". 390, processor slowed four times: median
  and 95th frame 17 ms, 15 of 540 over 34 ms. Stills in `motion-moment/`.
  Its core blocks (html, css, js) were run word for word at 1440 from the
  page file, with stand-in words: six scroll places looked at, no errors.
- springs: word for word, the card was 3 px past its place at 250 ms, then
  at rest; at rest from the start under reduced motion. Press not re-run.
- scroll-driven: word for word, scale .96 and opacity .6 entering, 1 and 1
  further up, at 1440 and 390; no movement under reduced motion.
- page-changes: `view.html` went to `view2.html` and back.
- lists: `waapi.html` sorted, took a second press mid-move, ended in order.
- svg: line drawn (dash offset 0); shape script ran.
- canvas: stand-in frames (a test card) followed the scroll down and back;
  reduced motion held the first.
- library: the count reached 42; the late card arrived.
- react: rows added and removed (3 left); the block was dragged and stayed
  inside its box.
- letters: Latin by letter, Arabic by word and joined; the by-letter Arabic
  line was wider and broken, as the page says.
- drag: coasted after release (635 to 973 px at 1440); under reduced motion
  stopped nearer and snapped (752 px).
- numbers: 215 mid-way, 240 at the end; 240 at once under reduced motion.
- three-and-film: the view answered both buttons; cues 1 then 2 as the
  film played.
- vector-and-timelines: no recipe. Both Lottie players drew our own file in
  a scratch folder the first time; not run today. Rive, Theatre: not run.
- index: a list of pages, no recipe; the pool finder check reads it.

## Not shown by any of this
That a recipe looks worth paying for, or holds with a client's pictures.
The full-size sheets in `motion-demos/out/` are the first recording's.
`canvas`, `letters` and `react` had a sentence of prose reworded after the
run; their code blocks are byte-identical to commit 6b9b79259.
