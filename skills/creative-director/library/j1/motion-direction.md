# Framework: motion and animation direction

Verified: 2026-12-14

## When to use

Use it to set the motion language of a brand, a film or an interface
and to review an animator's work. It turns the one-line principle in
[imagery and motion](../../frameworks/imagery-motion.md) into a spec.
The shared [motion](../../../motion-design/SKILL.md) pack holds the
how-to and catalogue; read it for tools.

## Method: the motion spec

1. **Personality.** Two words and a banned word (for example "swift,
   assured, never bouncy").
2. **Timing bands.** Feedback such as a toggle: about 100 ms. Small
   moves: 100 to 200 ms. A modal or panel: 200 to 300 ms. Most
   interface animation sits between 100 and 500 ms; the further the
   travel, the longer it takes [S7708].
3. **Easing.** Fast in, slow out (ease-out) for things that arrive;
   slow in, fast out for things that leave; linear only for a
   constant spin or a progress bar [judgment]. One family per brand.
4. **Choreography.** Order of arrival, stagger of 30 to 80 ms between
   siblings, and one hero moving at a time [judgment].
5. **Film pacing.** Cut length follows the idea: 1 to 2 seconds for a
   social hook, 3 to 6 for a hero, longer for story. Title or end
   card words: 1.5 s plus 0.3 s a word at least; end card: that
   reading time plus 1 s, never under 2 s
     ([imagery and motion](../../frameworks/imagery-motion.md)).
6. **Direction of travel.** Mirror reveals and wipes for Arabic
   (right to left); numerals and clocks do not mirror.

## Safety and access (checks you can fail)

- No more than three flashes in any one second, or keep the flash area
  below the threshold [S7703].
- Motion started by a user action can be switched off unless the
  motion is essential [S7704]; honour the reduced-motion setting.
- Moving, blinking or scrolling content that starts automatically
  and lasts over 5 seconds needs a pause, stop or hide control
  [S7705].
- `scripts/craft-checks.mjs flash` counts flashes in a window.

## Starting points

- Frame rates: 24 for a cinematic film; 30 to 60 new frames a second
  for all other movement, drawn characters and GIFs included (prefer
  MP4 to GIF). A television station's sheet wins for its file only.
  Change rate by true in-between frames, never repeats.
- Review animation in three passes: blocking (timing), polish (ease
  and overlap), finish (blur, texture, sound). Do not comment on
  texture at blocking.
- Ask for a motion board: eight seconds that show every rule, before
  the full piece.

## Run here

`scripts/craft-checks.mjs flash 6 2` ran (3 a second, passes). No
animation was made or reviewed here; motion work needs the animator
and a real device test (the client's team's), and a new paid tool needs
the owner.

## Trap

Approving motion on a fast machine only. Capture it at phone size and
ask the client's team to play it on a mid-range phone over 4G; check it
with sound off; if the idea needs the
motion to be smooth to land, it is fragile.

## When to depart

Depart from a brand's bands for a deliberate moment: a slow 800 ms
reveal on the hero logo is fine once; a slow bounce on every button
is not.

## Choosing

- **Code-based motion** (CSS or JS). Fits interface and web; not a
  rich character scene. Nearest alternative: Lottie.
- **Vector playback** (Lottie, Rive). Fits small, resolution-free
  icons and loops; not photoreal footage. Why not video: file size
  and crispness.
- **Video loops.** Fits photoreal backgrounds; costs weight and
  cannot respond to input.
- **Frame-by-frame or 3D.** Fits character and storytelling; fits a
  long lead time, not a one-week turnaround.
- **Kinetic type.** Fits sound-off social; not for a legal line that
  must be read for a stated time.
