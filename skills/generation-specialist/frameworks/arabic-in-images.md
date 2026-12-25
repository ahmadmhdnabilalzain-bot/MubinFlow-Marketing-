# Arabic in images: the one rule

Verified: 2026-12-20

No image or film model draws Arabic, and no Arabic goes into any image or
film prompt, not even for signage, a book spine or a menu board
(`LEDGER.md` 4qg, 4r, 4k). Arabic lettering is laid by the renderer and
composited over the picture. Every other file of this pack links here
instead of restating it.

## What this means in a plan

- A picture holds the scene; the renderer sets every Arabic word on top,
  in a clean area the prompt leaves empty
  ([layout](../playbooks/layered-poster.md)).
- The prompt is written in English only, and names the clean area, never
  the words that will sit in it.
- A wordmark or logo is never drawn by a model either: it is composited
  from the supplied file.
- Arabic that reaches a client passes the Arabic gate (`LEDGER.md` 4me)
  before it is served.

## Choosing

- A client asks for Arabic inside the picture: say yes to the Arabic,
  no to a model drawing it; lay it in the renderer.
- A scene needs signage in the picture: leave the sign blank and set the
  words over it, or use English-free, text-free props.
- Near alternative: draw it and fix it afterwards. Wrong; joined letters
  drawn by a model fail in ways a reader sees and a check does not.
