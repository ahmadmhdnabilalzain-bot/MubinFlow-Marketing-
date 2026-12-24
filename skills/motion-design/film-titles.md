# Film titles and cards: the owner's set

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when a film needs its studio mark, cards between scenes, screen
overlays, hero title or closing card. This is the owner's method
(23 December 2026). The numbers below are held by the code in
`packages/studio/src/titles` and by its tests.

Verified: 2026-12-23

Fits: trailer-style and launch films, and short films that carry a
title.

Not for: captions, lower thirds in an interview cut (video-editing) or
animated page type.

## The set and its lengths

| Piece | Order name | Length |
|---|---|---|
| Studio mark | `studio-mark` | 3 s |
| Card between scenes | `card` | 2.5 s |
| Screen overlay | `overlay` | 3 s, only where the story has one |
| Hero title | `hero` | 3.5 s |
| Closing card | `closing` | 3 s |

## The rules

- The hero title is real type made solid in Blender: exact letters,
  bevel, camera push, light sweep, dust, on a transparent ground.
- Small words, cards, lower thirds and credits are made by code, never
  by a picture or film model.
- A title is never still: 1.00 to 1.05 over the piece.
- A card lands on a hit of the music in 3 to 5 frames, then drifts.
  The hero title lands with a deep hit; the order reports the second.
- Words stay on screen at least 1.5 s plus 0.3 s a word. A default
  length grows to fit; a shorter ordered length is refused.
- The studio mark's monogram is letters only: code draws no emblem.
- Sparks, smoke and flares sit both behind and in front of the title.
- Fast arrivals carry the blur of a 180-degree shutter.
- 24 frames a second for a cinematic film; 30 to 60 for all other
  movement. Order the titles at the film's own rate (`fps`).
- 1080p or 720p (`size`), never larger.
- Test a title on a short stretch of a second or two; keep the full
  render for the final proof.
- Overlays go out as ProRes 4444 or PNG with transparency, never MP4.
- Whites are #EDEDED at most, leaning to the film's colour.
- No system letters and no unreadable script. Latin is spaced +150 to
  +300. Title speed follows the film's pace.
- Words stay inside the safe area of the film's shape; one film has one
  shape, set by the platform.

## Letters

Trajan, Futura, Helvetica Neue and Univers need a paid licence. Use a
free face for commercial work with the same character (all SIL Open
Font Licence, filed beside the font files):

| Style | Stands for | Latin | Arabic partner |
|---|---|---|---|
| `trajan` | Trajan | Cinzel | Amiri |
| `futura` | Futura | Jost | Reem Kufi |
| `helvetica` | Helvetica Neue | Inter | Noto Sans Arabic |
| `univers` | Univers | Archivo | Noto Sans Arabic |

Arabic letters are joined: never space them out.

## Marks that borrow American cinema

Rating cards, IMAX, "in theaters" and a named director are used only
when true of that client's film. UAE only.

## Ordering

`marketingStudioTitle(order, folder)` in `@payroll/marketing-studio`,
or `tsx packages/studio/src/titles/cli.ts orders.json folder`. The
order: `piece`, `words`, `sub`, `brand` (`primary`, `accent`),
`style`, `shape` (9:16, 4:5, 1:1, 16:9, 21:9), `seconds`, `hits` (the
music's hits in seconds), `tracking`, `size`, `fps`. Lay the files over the
film with
`marketingEditLayOverlays` in `@payroll/marketing-edit`.

## Checks

- Watch each piece over the film it is for, not over black.
- The words are the ordered words: read them on the last frame.
- Arabic reads right to left with its letters joined; the Arabic editor
  judges it.
