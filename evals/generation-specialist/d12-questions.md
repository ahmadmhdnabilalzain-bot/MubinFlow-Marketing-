# Questions: generation specialist, depth unit D12

Technical questions with keys (4gs). Half expert; a third selection (a brief,
which approach, why not the others, 4gx). Files are in
`skills/generation-specialist/`.

### GD1 (core)
Which GPT Image 2.6 field is raised first when small lettering is unclear, and
which second?

Expected answer: `quality` first, then `complexity`. Raising `complexity` adds
latency and can change what was to be kept, with no separate fee. [S13100] File:
`frameworks/makers-picture-gpt.md`.

### GD2 (expert)
A client wants a transparent cut-out from GPT Image 2.6 and a preview shows a
clean edge. What two settings give alpha, and what do you check?

Expected answer: `background: transparent` with `output_format` png or webp;
decode the file and check the alpha channel, not the preview. [S13100] File:
`frameworks/makers-picture-gpt.md`.

### GD3 (selection)
Brief: a circled vase on a kitchen photograph must change colour and nothing
else may move. GPT Image 2.6 or Nano Banana 3? Why not the other?

Expected answer: Either can serve; markup edit (a transparent PNG of circles,
same size as the first image, never with `mask`) fits a circled area; Nano
Banana 3 hard mask fits an exact shape, black kept. Plain GPT mask is guidance
only, so not for exact shapes. For pixel-identical areas composite the approved
edit back. File: `frameworks/makers-picture-gpt.md`.

### GD4 (core)
Name two things Nano Banana 3 alone offers among the Nano Banana family on the
page read 2026-12-14.

Expected answer: Native alpha transparency and hard mask editing (both
`v1beta`); also 8K and layered SVG. [S13101] File:
`frameworks/makers-picture-nano-banana.md`.

### GD5 (expert)
An 8K print picture is asked from a small 1K input with Nano Banana 3. What is
the route and the timeout?

Expected answer: Go to 2K first, then upscale; the upscale to 8K needs a
2K-class input. At 4K or 8K on high thinking allow a client timeout of 300
seconds or more. [S13101] File: `frameworks/makers-picture-nano-banana.md`.

### GD6 (selection)
Brief: 60 clean pack shots at 2K, no mask, cheapest wins. Nano Banana 3 or
Seedream 5.5? Why not the other?

Expected answer: Seedream 5.5 at 2K (USD 0.035 plus 0.008 a reference, read
2026-12-11) against Nano Banana 3 at 2K USD 0.0504. Nano Banana 3 only if a hard
mask, alpha or more than 10 references is needed. File:
`frameworks/makers-picture-nano-banana.md`.

### GD7 (core)
Six episodes of a character: head width over height reads 1.00, 1.01, 1.03,
1.06, 1.10, 1.13. What shape is it and what is the cause?

Expected answer: A steady climb in one direction is a chain: each episode opened
from the last frame of the one before. File:
`playbooks/series-identity-drift.md`.

### GD8 (expert)
Drift jumps once at episode 4 and stays. What do you pull and diff?

Expected answer: The record of episode 4 against episode 3: model id and version
(an automatic pick can change it), settings, reference ids, the opening frame
source, the descriptor text; also check the anchor was not replaced by a later
frame. File: `playbooks/series-identity-drift.md`.

### GD9 (selection)
Brief: a mascot in 30 clips over a year drifts without direction. Longer prompt,
anchors or a trained identity? Why not the others?

Expected answer: A trained identity (Element or LoRA): wandering drift means no
reference holds it. A longer prompt repairs the tail only; anchors and pins fix
a chain or a step. File: `playbooks/series-identity-drift.md`.

### GD10 (core)
Which identity route fits a mascot in only two clips?

Expected answer: Sheet references only; Element or LoRA cost more than two clips
repay. File: `playbooks/mascot-held-across-clips.md`.

### GD11 (expert)
Soul ID is offered for a camel mascot. What do you do?

Expected answer: Soul ID is built for people: test it on the mascot before
relying on it, and use an Element or a LoRA if the test fails. File:
`playbooks/mascot-held-across-clips.md`.

### GD12 (selection)
Brief: a mascot with a flat logo shape that only slides across the frame. Train
a LoRA or composite the artwork? Why not the other?

Expected answer: Composite the artwork: a slide needs no turn. A LoRA is for a
mascot that turns and recurs; training and hosting would cost more than the
clips. File: `playbooks/mascot-held-across-clips.md`.

### GD13 (core)
A shot shows a real tin whose label must read at the last frame. Which route?

Expected answer: Composite the supplied photograph on a generated plate; the
label is never generated. File: `playbooks/composite-or-generate.md`.

### GD14 (expert)
Image to video from the photograph is proposed for a pack with a small label
during a slow push-in that ends before the label fills the frame. Allowed?

Expected answer: Yes, with the label row checked on the last frame and the
composite named as the fall-back. [judgment] File:
`playbooks/composite-or-generate.md`.

### GD15 (selection)
Brief: a plain bare bottle, no print, in a hand. Which rung and why not the
composite?

Expected answer: Reference generation is acceptable for a plain shape (check
proportions), but the hand is a catalogue fault: make the hand and product
apart. A composite of a still cut-out will not do for a held product. File:
`playbooks/composite-or-generate.md`.

### GD16 (core)
Which kinds of thing are never generated in a fidelity plan?

Expected answer: Label copy, the logo, Arabic on the product, a screen or
interface, and a named real place. File:
`playbooks/product-and-place-fidelity.md`.

### GD17 (expert)
The client says "just have the AI make the box". What is the answer?

Expected answer: The box is the client's own product: use the supplied
photographs and composite; ask for more views if a turn is needed. File:
`playbooks/product-and-place-fidelity.md`.

### GD18 (selection)
Brief: a film names a real hotel lobby. Generate a plate or use the client's
pictures? Why not the other?

Expected answer: Use the client's own pictures or a shoot; a generated plate of
a named place is a substitution the file forbids. A generated plate is only for
an invented setting. File: `playbooks/product-and-place-fidelity.md`.
### GD19 (core)
What is the Veo 3.1 status on the Gemini API read on 2026-12-11?

Expected answer: Shut down on 22 October 2026; the Omni route is the Gemini API
route, and a Veo 3.1 request on the Gemini key is refused. File:
`frameworks/makers-video.md`.

### GD20 (expert)
A client wants a 2.39:1 film straight from a video model. Answer?

Expected answer: No model here takes 2.39:1; the ratio lists run 21:9 to 9:16
with adaptive. Generate at the nearest listed ratio and crop in the edit; a
ratio written in a prompt loses to the field. File: `frameworks/makers-
video.md`.

### GD21 (selection)
Brief: a clip with two reference videos and three voices. Kling 4.0, MiniMax H3
or Happy Wan? Why not the others?

Expected answer: Kling 4.0 (5 reference videos and 3 voices stated). Happy Wan
and MiniMax name no such counts on the pages read; MiniMax H3 fits an open-
weight or self-hosted need instead. File: `frameworks/makers-video.md`.
