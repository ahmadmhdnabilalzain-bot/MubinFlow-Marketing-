# Selection questions (rich sites, W4): web-developer

Each gives a brief. Answer which approach, why it fits, and why the near
alternatives do not (LEDGER 4gx). Keys are in the named file.

### S1 [Expert]
A Dubai bike workshop wants a colour and wheel configurator with a live
price. Poster, loop video or live scene as the first view, and when does
the scene code start?

Expected: Poster plus HTML chooser first; scene at `load` (not idle)
  because visitors tap within seconds. A loop alone has nothing to
  choose with; scene on idle would delay the first tap.

File: library/rich/loading-order.md

### S2 [Expert]
An Abu Dhabi restaurant has 24 dishes and wants "a 3D menu". What visual
for each dish, and what URL structure?

Expected: Photographs for most, turntable video for a few, modelled 3D for
  the six to sell. One prerendered URL per dish in both languages; not
  one page with the list inside the scene.

File: library/rich/playbook-3d-menu.md

### S3
A farm's story page has seven chapters and a small budget. Scene, scrubbed
video or CSS reveal?

Expected: CSS scroll-driven reveal, one muted loop in a pinned chapter.
  A scene adds weeks and bytes for no reason the words cannot give;
  scrubbed video only where the chapter needs it.

File: library/rich/playbook-scroll-story.md

### S4 [Expert]
A scene shares a page with a heavy tag manager and a chat widget; taps feel
slow. Yield, worker or cut the scene?

Expected: Trace first. Yield between chunks (INP 400 to 16 ms in the test)
  and defer the widgets; a worker only if yielded work still misses
  frames. Cutting the scene fits when the trace blames the vendors.

File: library/rich/threads-and-budgets.md

### S5
An Arabic-first brand wants its own display face on the headline. System
face, subset with swap, or optional?

Expected: Subset with layout features and swap with a measured fallback,
  so the face shows on the first visit without moving the page. Optional
  hides the brand face on first view; a system face loses the identity.

File: library/rich/fonts-arabic-english.md

### S6
A catalogue site with live stock wants a 3D product view. Static
generation or server rendering?

Expected: Server rendering for live stock and price, shell and poster in
  the HTML, scene client-only. Static fits only if prices change by
  release; dynamic rendering for bots fits neither.

File: library/rich/search-visibility.md

### S7 [Expert]
A product preview canvas, a decorative hero canvas and an object-picking
scene: how is each named?

Expected: Decorative: `aria-hidden`. Preview: `role="img"` with a live
  label. Picking scene: HTML buttons for every action, canvas still a
  picture; focusable objects only if they are the controls.

File: library/rich/accessibility-3d-motion.md

### S8
A client has 300 visits a month and wants to know if the site is fast.
Beacon, CrUX or Lighthouse?

Expected: Lighthouse on the poster rung plus a lab trace; a beacon yields
  too few visits to read and CrUX may have no data. A beacon is the client's
  own to run; we keep no watch. Never quote the lab TBT of a scene.

File: library/rich/field-measurement.md
