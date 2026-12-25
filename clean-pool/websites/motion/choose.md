# Which tool moves this

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## When NOT to move

The first movement to design is the device of the idea doing its job
(`concept/idea.md`, the device): if the page has one moving thing, it
is that. Then say: "this moves because ..." (what the visitor learns or
can now do). Without the sentence, it stays still. Also still: body text, prices,
forms, anything being read or typed, and a first screen that already
makes its point.

These make a page look like a template. Do not use them:

- cards rising one after another as they are reached
- a progress bar along the top
- a dot-and-line timeline that draws on scroll
- headlines whose letters fly in

Also the same entrance on every block (B25, C72, C74).

## Which tool

Take the first line that does the job. A lower one costs the phone more.

| Need | Tool | Added weight |
|---|---|---|
| arrival, hover, press | CSS with `linear()` spring | none |
| tied to scroll position | CSS scroll and view timelines | none |
| pinned scene with its own maths | `../build/scroll-scene.md` H2 | none |
| layout or page change | view transitions | none |
| reorder a short list | Web Animations API | none |
| line draw, mask, shape | SVG and CSS | none |
| frames made in advance | canvas | the frames |
| several things in order, spring | Motion | 34 KB |
| rows added and removed, drag | Motion with React | 128 KB |
| a 3D object between views | Motion driving three.js | 34 KB + 3D |

Weights are gzipped, measured on our demos. The React line holds React
itself (69 KB), so it is about 59 KB of Motion for React on top.

## Rules that hold for all of them

1. Move `translate`, `scale`, `rotate` and `opacity`. They do not make
   the page lay itself out again.
2. Words and the main action are readable at once; nothing gates them
   (B27).
3. Under reduced motion the movement stops; states and words stay (B29).
4. The page's own scroll is never taken or smoothed (B26).
5. Words that move in start faint (opacity .2), never invisible.
6. If a new browser feature is missing, the page must still be whole.
   Each file says what that looks like.

## Which browsers

From MDN browser-compat-data 8.1.14 (first version with support). We
could run Chromium only, so Safari and Firefox are their word, untried.

| Feature | Chrome | Safari, iPhone | Firefox |
|---|---|---|---|
| `linear()` easing | 113 | 17.2 | 112 |
| scroll and view timelines | 115 | 26 | 159 |
| view transition, same page | 111 | 18 | 144 |
| view transition, between pages | 126 | 18.2 | 162 |
| CSS `d` (path morph) | 52 | **no** | 97 |

## Cost on a phone

Every demo, 390 wide, processor slowed four times, Chromium without a
screen: the middle frame and the 95th of 100 were 17 ms in all. Frames
over 34 ms: React 3 of 234, Motion and 3D 1 each, the rest none.
This is a slowed desktop with plain boxes, not a real phone: check the
built page with the client's pictures.
