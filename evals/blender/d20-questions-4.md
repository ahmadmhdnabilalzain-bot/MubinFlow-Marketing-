# Questions: depth wave D20, part four

Additions of 2026-12-14 to the Blender pack (continues part three).
Types: expert (E), selection (S), factual (F).

### E97
(S) Arabic lettering for a film?

Expected answer: Shaped outlines or a design-tool layer; not Blender's text
object.
File: `arabic-and-uae.md`

### E98
(E) A right-to-left film?

Expected answer: Mirror direction and movement in the structure.
File: `arabic-and-uae.md`

### E99
(S) Captions?

Expected answer: Burned from an ASS file in FFmpeg; not a Blender text strip.
File: `arabic-and-uae.md`

### E100
(S) A sound note after the picture is final?

Expected answer: Swap the audio into the file; never re-render the picture.
File: `sound-in-blender.md`

### E101
(E) Where is loudness proved?

Expected answer: With FFmpeg on the delivered file, not Blender's meters.
File: `sound-in-blender.md`

### E102
(S) A dialogue-heavy film?

Expected answer: A DAW and a sound designer; Blender is not a mixing console.
File: `sound-in-blender.md`

### E103
(S) A cut of a few clips and a long multicam interview?

Expected answer: The sequencer in a script; Resolve for the long interview.
File: `vse-cutting.md`

### E104
(E) What to retime?

Expected answer: Silent B-roll only; not clips whose sound matters.
File: `vse-cutting.md`

### E105
(S) A plain join with no grade?

Expected answer: FFmpeg concat or xfade.
File: `vse-cutting.md`

### E106
(E) Proxies in a headless render?

Expected answer: Off; confirm strips read the originals: a proxy gives a soft
final.
File: `vse-proxies-sync-framerates.md`

### E107
(S) Mixed frame rates?

Expected answer: Convert each clip to the project rate first; not a mixed
timeline.
File: `vse-proxies-sync-framerates.md`

### E108
(E) Sound drift?

Expected answer: Fix at ingest by constant-rate conversion; not by nudging.
File: `vse-proxies-sync-framerates.md`

### E109
(S) Before a long paid render?

Expected answer: The free checks: one frame, three test frames, a draft.
File: `judging-a-finish.md`

### E110
(E) What can the agent not judge?

Expected answer: Taste; the viewer (a Claude agent) decides the look; the
agent has cheap tells and the area table.
File: `judging-a-finish.md`

### E111
(S) A rendering regression?

Expected answer: A metric pass; not for a creative choice.
File: `judging-a-finish.md`

### E112
(S) Depth of field for a hero frame and for a layer shot?

Expected answer: In the camera for a hero frame; in the compositor for a layer
shot or a draft.
File: `lens-and-finish-effects.md`

### E113
(E) What test does an effect pass?

Expected answer: It separates, connects, unifies or hides; "cinematic" is a
cheap tell.
File: `lens-and-finish-effects.md`

### E114
(E) Grain on a noisy plate?

Expected answer: Never; one pass at the end for unity.
File: `lens-and-finish-effects.md`

### E115
(S) A crash in a GPU-context step?

Expected answer: Set the compositor device to CPU or use a machine with a GPU
context; not retries.
File: `headless-troubleshooting.md`

### E116
(E) Exit 0 with a wrong file?

Expected answer: Check the output, not the exit code.
File: `headless-troubleshooting.md`

### E117
(S) A name that fails on the installed build?

Expected answer: Probe the enum or attribute on that build; not forum fixes.
File: `headless-troubleshooting.md`

### E118
(S) A join the engine does not list?

Expected answer: Choose one of the eight kinds; not a refused effect.
File: `engine-support.md`

### E119
(E) A local grade, stabilise or denoise?

Expected answer: A separate pass outside the engine, brought in as a layer or
clean source.
File: `engine-support.md`

### E120
(E) A ramped clip whose own sound matters?

Expected answer: Cut the sound as its own item; the clip's audio is not
heard.
File: `engine-support.md`
