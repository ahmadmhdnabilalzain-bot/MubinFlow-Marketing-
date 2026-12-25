# Depth questions: motion design, second pass

Depth review D6, second pass. Two thirds expert, a third selection.

### Q1 (expert)
What contrast must a callout ring hold, and against what?
Expected answer: 3:1 against the adjacent colours (WCAG 1.4.11), checked on
the screen and on the scrim [S12516].
File: `callouts-and-highlights.md`

### Q2 (expert)
A looping pulse ring sits beside body text for 10 seconds. Issue?
Expected answer: Moving content over five seconds beside other content needs a
pause, stop or hide control [S12510].
File: `callouts-and-highlights.md`

### Q3 (selection)
Five named parts of a screen must be pointed out. Which callout?
Expected answer: Numbered steps, one per beat; leader lines past four labels
get unreadable.
File: `callouts-and-highlights.md`

### Q4 (expert)
Does the Lottie spec give a size budget?
Expected answer: No; the pack's weight limits stay judgment [S12519].
File: `character-and-rigs.md`

### Q5 (selection)
A mascot appears in eight shots. Method?
Expected answer: A rigged character; limited animation if the budget is small;
frame by frame only for under 10 seconds.
File: `character-and-rigs.md`

### Q6 (expert)
A character reacts to taps in an app. Lottie or Rive?
Expected answer: Rive, because it has a state machine; Lottie suits one-way
loops.
File: `character-and-rigs.md`

### Q7 (selection)
Which route for a product with exact text in two scripts?
Expected answer: Code for the text, footage or a lit model for the product;
generation never for text or the product.
File: `code-or-generation.md`

### Q8 (expert)
State the decision order for a shot.
Expected answer: Code only for lettering and real figures; footage if real; a
model if it must turn; generation only for what nobody sees closely.
File: `code-or-generation.md`

### Q9 (expert)
What must be re-read for each generated clip?
Expected answer: Its licence and the platform's label rule for generated media.
File: `code-or-generation.md`

### Q10 (expert)
What does mix-blend-mode blend with, and since when is it Baseline?
Expected answer: The content behind it in the same stacking context; widely
available since January 2020 [S12517].
File: `compositing-basics.md`

### Q11 (expert)
Fringe on a cut-out over a dark ground: likely cause?
Expected answer: Straight against premultiplied alpha mismatch, or premultiply
done twice.
File: `compositing-basics.md`

### Q12 (selection)
Hair against a busy ground: mask or matte?
Expected answer: A matte (pixel); a vector mask fits shapes you can draw.
File: `compositing-basics.md`

### Q13 (expert)
What does FFmpeg chromakey similarity 0.01 and 1.0 mean?
Expected answer: 0.01 matches only the exact key colour; 1.0 matches
everything [S12520].
File: `keying-and-roto.md`

### Q14 (expert)
What does blend 0.0 do?
Expected answer: Each pixel is fully clear or fully kept, giving a hard
scissor edge [S12520].
File: `keying-and-roto.md`

### Q15 (selection)
A subject wears green against a green screen. Route?
Expected answer: Ask the client for a new take, or regenerate the shot; do not
key, and no hand roto. File: `keying-and-roto.md`

### Q16 (selection)
Which check for a smoothness question on one move?
Expected answer: A burst of consecutive frames; the difference series only
shows holds.
File: `measuring-a-render.md`

### Q17 (expert)
Which series for a flash question?
Expected answer: The luminance series, against the three-flash rule [S12518].
File: `measuring-a-render.md`

### Q18 (expert)
Why never sign off a move from stills?
Expected answer: A still does not show motion.
File: `measuring-a-render.md`

### Q19 (expert)
Why is letter-spacing wrong for Arabic?
Expected answer: Arabic is cursive; repetition for emphasis is not letter-
spacing, and joining breaks [S12521].
File: `method-arabic-and-gulf.md`

### Q20 (selection)
Animation unit for an Arabic line?
Expected answer: The word, or a mask or clip run right to left; never letters.
File: `method-arabic-and-gulf.md`

### Q21 (expert)
Which digits in a UAE commercial price?
Expected answer: Western digits unless the brief sets Arabic-Indic; never mix
in one figure.
File: `method-arabic-and-gulf.md`

### Q22 (selection)
A weekly stat card: run the wide idea stage?
Expected answer: No; reuse the approved format and vary the data.
File: `ideas-then-builds.md`

### Q23 (expert)
What makes a two-second test valid?
Expected answer: It needs no full render; otherwise it is a build.
File: `ideas-then-builds.md`

### Q24 (expert)
Why not test ideas with the final music?
Expected answer: It hides a weak move.
File: `ideas-then-builds.md`

### Q25 (expert)
A value is 15 per cent off: redo the beat?
Expected answer: No; patch it (under 20 per cent). Redo when the fix needs a
second curve or hold.
File: `method-routes-and-faults.md`

### Q26 (expert)
Why trace before changing?
Expected answer: A change made first hides which change fixed it.
File: `method-routes-and-faults.md`

### Q27 (selection)
Cause unclear and fault intermittent: what?
Expected answer: Trace across several renders; one render is not proof.
File: `method-routes-and-faults.md`

### Q28 (selection)
A weekly offer card in three ratios: template or build?
Expected answer: Template; same input gives the same file, ratio as its own
composition.
File: `motion-html-templates.md`

### Q29 (selection)
A hero product film: template?
Expected answer: No; templates cannot place a product or time to music.
File: `motion-html-templates.md`
