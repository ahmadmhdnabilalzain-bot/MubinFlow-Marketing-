# Judge and fix, clause by clause

Vision sentence (owner's words, LEDGER 4sa), judged against the shots and
the recording. Score 1 to 5. Anything under 4 is fixed or named as a gap.

| Clause | Now | What I did or what is missing |
|---|---|---|
| Smooth 3D UI motion | 4 | Springs (300/28/0.8) drive every move; camera push-in 300 ms on each screen; steady 60 fps could not be proven on a phone GPU. |
| Translucent frosted glass dashboard | 4 | One deck: layered radial light, 40 px blur, 0.5 px specular edge. Backdrop is a flat gradient, so blur has little to show yet. |
| Floating in dark space | 4 | Void #08080a, amber rim light low in the frame, film grain. Floats on desktop; fills the screen on phone. |
| Glowing holographic data rings | 4 | Real WebGL arcs with glow: stage, concepts, rounds, clock. Not holographic enough: no depth layering of the rings yet. |
| Rotating and expanding | 4 | Slow rotation; each state change kicks an expansion. Off under reduced motion. |
| Subtle camera push-in | 4 | +12 % depth, eased, on every route change. |
| Iridescent light on metallic edges | 3 | Conic edge glide on the deck and a sheen on the rings. Metal reads weakly; needs a real environment reflection. |
| 60 fps | 3 | Frame-stepped recording is exact 60. Live trace under throttle is in `perf/`. Software GL only. |
| Ultra-clean big-tech reveal | 3 | Layout and type are clean. The picture content is the weak part. |
| Octane-render finish | 3 | Five different real-looking photographs and a plinth plate; the deck is now a lit object. Still centred, clean product shots. |

## Imagery

Pictures are now Nano Banana 3 photographs (see README). They read as a
studio set, clearly better than the stand-in renders, but still show the
smooth, centred look of generated images and share one bottle shape. A
fair viewer may still guess they were generated, so the Octane line is
scored 3, not higher, and the pass mark is not claimed.

## After the lead's rulings (4st, 4sz)

Every ring is now labelled in words with its live value, in the centre
of the large ring or under the small one ("Stage 4 of 7"). Rings are
removed where there is no order to show (sign-in, help). Push-in is 300
ms; the scene pauses when the tab is hidden; reduced motion and low-power
devices get a still scene; pixel ratio is capped at 2; Arabic text is
16 px or more at 1.7. `node tools/check-ui-bans.mjs lab/app-directions/a2`
reports 0 breaches. The deck now floats above a real stone plinth with warm light behind it
(photograph in the shader, with slight pointer parallax) and a warm
lower rim on the glass edge, so it reads as a glass object in a room.

## Loop used

1. Shoot every screen at 2x. 2. Read each shot against the table.
3. Fix the lowest clause that code can fix. 4. Shoot again.
Fixed this way: rings hidden behind blur (moved to a second canvas),
muddy glow (narrowed), dock covering buttons (compact lists), ghost
rings crossing sign-in text (dimmed to 10 %), short decks leaving empty
space (deck fills the viewport).

## Part C self-audit (no "AI look")

Waxy or plastic surfaces: the caps and glass are a little too clean.
Default generator look: partly, centred product on a glow (named gap). Glowing orbs, mesh
or aurora blobs: none; rings are thin arcs. Fake dashboards: none, the
rings carry real order state. Every block fading up: only the first
paint staggers, once. Stock landing order: not a landing page.
