# Motion and micro-interaction design

Verified: 2026-12-10

## When to use

Use when a title, a transition, a button, a loading state, a form
response or a reveal will move on a screen. `arabic-in-motion.md` holds
the Arabic-shaping rules; the motion-design and video-editing packs hold
timing craft for film; this file is the designer's decision layer for
interface-level motion: whether to move, how, and what to hand over.

## Decide: does it earn its motion?

A micro-interaction has four parts: a trigger, a rule, feedback, and
a loop or end [judgment]. Add motion only if it does one
of these jobs:
1. Confirms an action (a button press, a save, a sent form).
2. Shows where something came from or went (an item into a cart).
3. Directs attention once (a new offer in the hero).
4. Hides waiting (a skeleton while content loads).
If it does none, remove it. Decoration that loops beside text lowers
reading and fails the pause rule (`wcag-22-design.md`).

## Numbers [judgment unless tagged]

- Micro feedback (press, toggle, tick): 100 to 200 ms.
- Small movement (menu, tooltip, toast in): 150 to 250 ms.
- Large movement (sheet, page, reveal): 250 to 400 ms; over 500 ms
  feels slow on a phone [judgment] (Material 3 publishes a duration
  token scale on its motion pages [S106]).
- Exits are shorter than entries, about 70 per cent [judgment].
- Easing: ease-out for things that enter, ease-in for things that
  leave, ease-in-out for moves across the screen; linear only for
  loops and progress. Write cubic-bezier values in the spec.
- Stagger: 30 to 60 ms between items, three to five items; more
  becomes a wait [judgment].
- Auto-play limit: 5 seconds before a pause control is needed [S1];
  banners 15 s or less (`banners.md`).
- Loading: show a skeleton or a progress mark if a wait passes
  1 second; under 1 second show nothing [judgment].

## Arabic-safe rules

- Animate whole lines or words; never per letter; use a mask reveal
  right to left for Arabic and left to right for Latin (`arabic-in-motion.md`).
- Direction follows reading: a panel enters from the right in an Arabic
  layout; a back arrow points right; a progress bar fills right to
  left [judgment].
- Test the finished export, not the preview: Lottie and canvas tools
  can break joins.

## Formats and what each gives you

- CSS transitions and keyframes: best for button and UI states; small;
  honour `prefers-reduced-motion` in the same file [S97].
- Lottie (JSON from After Effects through an export plugin): vector
  animation for icons, loaders, small illustrations; small files; the
  format is documented [S105]. Limits: no raster effects in many
  players; expressions and some effects fail; Arabic text should be
  converted to outlines, never live text [judgment].
- Rive: runtime with a state machine, so an animation can react to
  input (hover, press, toggle); the app is the editor and the runtime
  is a library [unverified: the docs page for the runtime overview
  returned no content on 2026-12-10].
- Animated SVG: for logos and line icons; keep paths outlined.
- GIF: only for places that accept nothing else; large, 256 colours;
  use video or WebP where allowed (`formats.md`).
- Video (MP4, muted loop): for backgrounds and product shots; give a
  poster image and a still for reduced motion.
- After Effects: the source for Lottie and banners; the agent writes the
  specification, the client's own maker or the host's motion tool makes it
  (the motion-design pack holds the craft).

## Method: the motion specification

For each moving part write: name, trigger, what moves, from and to
values, duration in ms, easing, delay, loop (yes or no and count),
reduced-motion alternative, file format, weight cap, Arabic variant.
One line per field. Done when a developer or a motion artist could build
it without a call.

## Hand-off

1. Frames at start and end (and one in the middle if it overshoots).
2. The spec table above.
3. The file (Lottie JSON or CSS snippet) tested at 360 px, in both
   languages and in dark mode.
4. A still for `reduce` and for email clients, which do not play
   Lottie.
5. Weight: aim for a Lottie under 100 KB and a loop under 1 MB of
   video on mobile [judgment].

## Tools and how the agent gets the same result

- After Effects with a Lottie exporter, Rive, Figma prototyping and
  Canva animation: the app gives the agent none of them directly. The
  agent writes the specification; the client's own maker builds it; or
  the host's motion tool produces a piece from a written
  motion specification (`film-producer` pack, `write-the-production-plan.md`).
- A LottieFiles skill is in the agent's list (the external
  lottiefiles skill); use it to write or inspect Lottie JSON.

## Worked example (Rimal Roastery product card)

The "added to cart" tick on a grocery-style card: 160 ms scale from
0.9 to 1 with ease-out, a 12 px checkmark stroke draw of 200 ms, no
loop. Reduced motion: the tick appears with no scale. Arabic card:
the tick sits at the end of the line (left in Arabic), and the label
"أُضيف إلى السلة" fades in as one line. File: CSS only; no Lottie
needed.

## Failure modes

- Motion with no job; a looping hero over body text.
- Arabic text typed live in a Lottie; letters fall apart.
- A 1.2 MB Lottie where CSS would do.
- No reduced-motion alternative; no still for email.
- Easing left to the tool's default, so every part moves differently.

## If results are bad, check first

Play it at one third speed. If two things move at once and the eye
does not know where to go, remove one.

## Choosing

- A press or tick: 100 to 200 ms ease-out. Not a spring that outlasts
  the action.
- A sheet or page: 250 to 400 ms. Not over 500 ms on a phone.
- A loading wait over 1 second: a skeleton. Under 1 second: nothing.
- An attention cue once: a single move on first load. Not a loop beside
  text; it fails the pause rule.
- Reduced motion: a still or a fade as the alternative. Near
  alternative: shorter durations only; fine for most, not for
  vestibular triggers such as large parallax.

## Traps

- Motion that hides a slow page rather than the wait; fix the page.
- Stagger over five items becomes a queue.
- Arabic reveal animated letter by letter breaks joining (see Arabic
  in motion).
