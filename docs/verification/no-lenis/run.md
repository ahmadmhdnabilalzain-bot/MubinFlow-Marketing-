# Native scrolling

Both pages that called Lenis, built and opened in Chromium (software GL).
Each: a scripted jump and a wheel turn move the page at once; no page
errors; no `data-smooth` flag.

| page                      | 390 x 844   | 1440 x 900     |
|---------------------------|-------------|----------------|
| demo index en, ar, far    | scrolls     | scrolls        |
| demo scroll en, ar        | scrolls     | scrolls        |
| proof-cafe story          | flow, 1-2-3 | pinned, 1-2-3  |

The story reads the scroll position itself: `--p` went 0, 0.50, 1.00 and
the beat 1, 2, 3.
