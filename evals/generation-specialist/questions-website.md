# Questions (website hero): generation-specialist

Answer from the pack alone. Each shows the expected answer and file.

### QW1
A hero is to be rendered from a Blender scene. Why does the plan ask
Blender for a text-safe box, and when is it checked?

Expected answer: the headline and buttons are live HTML text, never
pixels, so one side of the frame must stay calm. The box is drawn in the
Blender brief and checked empty in the clay beauty before any model call,
then again in the final with an overlay.
File: `website-hero-from-scene.md`

### QW2
The wide hero is approved. The Web Developer asks for the phone picture.
Do you crop the wide one? Why?

Expected answer: no. A narrow screen needs its own crop of what matters,
not the wide picture shrunk [S40211]. Ask Blender for a tall camera
(4:5 or 9:16) from the same scene with its own text-safe box; it is its
own render and its own drift check. Design the phone one first.
File: `website-hero-from-scene.md`

### QW3
How is the Arabic edition of a hero made, and what is never done?

Expected answer: the layout is flipped in Blender, so the quiet ground
moves to the start side of the line (the right in Arabic) [S40212]; the
finished picture is never mirrored, because a flip reverses any label or
dial on the product. People and arrows are re-aimed, not mirrored.
File: `website-hero-from-scene.md`

### QW4
The developer says the hero loads slowly. Do you spend credits on a
lighter render? What do you hand over instead?

Expected answer: not first. The wait has four parts (first byte, load
delay, download, render delay) and a smaller file cuts only the download
[S40209]. The developer sets `fetchpriority="high"` and no lazy loading
[S40210]. You hand the widths, format and byte budget per slot, agreed
in writing before the first paid call.
File: `website-hero-from-scene.md`

### QW5
What are the accept rows a website hero adds to the plan's three?

Expected answer: text-safe box empty at every slot and in both editions;
each slot a render of its own camera; masks on their edges; brand colours
true with no lettering from the model; the Web Developer's width and byte
budget confirmed before the first paid call.
File: `website-hero-from-scene.md`
