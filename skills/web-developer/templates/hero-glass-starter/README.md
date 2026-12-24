# Hero starter: a glass letter, big type, a camera that flies

A full-screen first screen for a studio site: one glass letter that
turns toward the pointer, a headline set edge to edge over it, a
hairline navigation bar, and a camera that flies past the letter into a
field of glass fragments as the page scrolls. English and Arabic. Read
the recipe `library/craft/cap-layoutsys.md` first; this folder is the
code it describes.

## Use it

Copy the folder into the client's workspace with `site_workspace`, then install,
build and preview through the same tool. The build uses a relative base, so the
output folder runs from any path. Check it with `site_check` at every width of
the list (320, 390, 768, 1024, 1440, 1920 px and a phone held sideways). Make
any extra pictures with `media_make`. There are no image files and no light-map
file to publish: the light comes from drawn panels in `src/Scene.jsx`.

## Change for a client

- `src/copy.js`: every visible word in both languages. Nothing else is
  ever shown. Keep each headline line to one or two short words.
- `src/noon.json`: the letter outline, one command per line. For
  another letter take its outline from the brand's own font and keep
  the same file shape. Letters with two or three parts work best.
- `src/hero.css`: the colours at the top. Keep text contrast and keep
  the ground and the surfaces on it clearly apart.
- `src/Scene.jsx`: light colours and strength. Keep one warm key and one
  cool rim.

## Rules it already follows

- Exact dependency versions, no GSAP. Scroll is native and only read; motion is
  transform, opacity and clip only.
- Reduced motion shows one composed frame: no cursor, no veil.
- The canvas pauses when the tab is hidden; pixel ratio is clamped to 2.
- The headline is real text, so screen readers and search read it.
- Arabic letters stay joined: the headline moves by word, not by
  letter, and gets no letter spacing.

## Do not

- Do not add boxes, cards or rounded rectangles over the canvas.
- Do not show any technical word on the page.
- Do not replace the letter with a sphere, blob or primitive shape.
