# Arabic in motion

Verified: 2026-12-10

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## When to use

Use it when Arabic text moves: titles, kinetic type, animated banners,
lower thirds, captions burned into video, Lottie and CSS animation.
Use `arabic-type.md` for static setting and the motion-design pack for
timing and easing. The Arabic editor checks reading speed and
subtitles; this file is about whether the letters survive the tool.

## Why Arabic breaks in animation

An Arabic letter has no fixed shape. The shaping engine looks at the
letters before and after it and picks isolated, final, medial or
initial forms, then ligatures and mark positions [S27]. Any tool
that splits text into single characters before shaping takes away the
context, and the letters fall apart into isolated forms. That is the
whole class of failure; every fix is a way to keep the context.

## Safe and unsafe animation units

- Safe: the whole line, or a whole word. Fade, slide, scale and mask
  wipe on a word or line keep every join.
- Safe with care: a mask or clipping reveal that moves across a line
  right to left, which follows the reading direction.
- Unsafe: per-character animators, per-letter delay, random character
  offsets, and typewriter effects that add one character at a time
  and re-shape each time (the last letter changes form as the next
  arrives, so the word flickers).
- Unsafe: tracking and letter-spacing animation. Arabic joins do not
  space out; stretching is on the baseline stroke and not equal between
  letters [S20].
- Unsafe: per-letter colour or per-letter rotation unless each letter
  is drawn as separate artwork on purpose.

Decision rule: animate by word. If the brief wants a letter-by-letter
effect, redraw the word as outlined artwork split at its natural join
points and build the effect there, or change the effect [judgment].

## Settings to check in the tool

State the tool's real settings in the pack's `tools.md`; read the
version's help before each job.

1. The text engine or paragraph composer must support right-to-left
   and complex scripts. In some editors this is a preference (for
   example a Middle Eastern composer or "world-ready" setting) and the
   default may be wrong [unverified].
2. Direction: set paragraph direction right to left. A line in a
   left-to-right paragraph reverses punctuation and numbers.
3. Font features: keep contextual alternates, required ligatures and
   mark positioning on [S27].
4. Fonts: use a font with full Arabic shaping tables; many display
   fonts have none and fall back to isolated letters.
5. Lottie, SVG and web animation: shape text on the platform where it
   is viewed, or export the text as outlines. A converted font may
   lose contextual rules [unverified].

## Kashida and stretch in motion

A "stretch" animation lengthens the join between two letters. It is a
real feature of the script: stretched words appear in headings and
signs [S20]. Rules:

1. Lengthen one join in a word at most, the one a calligrapher would
   choose, not every join [S20].
2. Lengthen with the baseline stroke, not with tatweel characters:
   tatweel has a fixed width and has to be typed [S20]. Animation by
   adding tatweel steps in jumps.
3. Animate stretch on an outlined, shaped word. Done when the join
   grows smoothly and letter bodies keep their shape.
4. A stretch that grows a word past its container is clipped or
   reflowed. Set the maximum length in the spec.

## Marks, dots and numerals in motion

- Dots and vowel marks lag when a tool animates them as separate
  glyphs. Keep marks with their base; check frame by frame at
  0.5 seconds.
- Numerals: European digits inside an Arabic line keep their own
  left-to-right order; a counter animation may reverse them. Check
  that the digits read in the right order at each frame.
- Mixed lines (brand name in Latin inside Arabic): set direction by
  the paragraph, not by hand-inserted spaces.

## The tool test (run once per tool and version)

No tool is trusted until it passes this test; do the run in the first
real job and record the result. Result for each tool: to measure in
the first real job.

1. Test strings, each at three sizes (24, 48, 96 px):
   - a word with all four forms (initial, medial, final, isolated);
   - a word with the lam-alef ligature (لا);
   - a word with dots above and below;
   - a vowelled word;
   - a mixed line: Arabic with a Latin brand and European digits.
2. Animate each string: fade in, slide, per-word stagger, and a mask
   wipe.
3. Check on frame 1, the midpoint and the last frame: all letters
   joined, no isolated forms inside a word, marks on the right base,
   the digit order intact, the line direction right to left.
4. Pass line: every string passes every check at every size. One
   failed join in a test word fails the tool for that effect.
5. Record sheet, one row per tool, version, effect and size: result,
   screenshot name, the workaround, the date.

## Worked mini-example

Daleel Home Care (fictional): a 6-second animated banner with the
Arabic line "صيانة مكيفات في أبوظبي" ("air-conditioning maintenance
in Abu Dhabi"). The brief wants the words to fly in one letter at a
time. The tool splits the text and the line renders isolated letters.
Fix: stagger by word, right to left, 120 ms apart; the last word
(أبوظبي) lands on the call to action beat. Reading order and joins
stay intact. Record the effect as "per-word stagger: pass".

## Failure modes

- Per-character animator on live Arabic text: isolated letters.
- Text rasterised below display size: soft dots, lost marks.
- A caption template built for English that reverses Arabic order.
- A tool update changing shaping: re-run the test.

## If results are bad, check first

Whether the unit is a word, then the composer and direction, then the
font's tables, then whether the text was shaped before it was split.

## Choosing

- A title that animates: reveal whole words or lines by fade or move.
  Not letter by letter, which cuts the joins.
- Kinetic type with per-letter effects: render the shaped line to
  shapes first, then animate the shapes. Near alternative: a video
  render from a tool that shapes correctly; it costs editability.
- Burned-in captions: a shaping-correct tool and a check at full size.
  Not an effects plug-in that has not been tested with Arabic.
- Lottie or CSS: test the real string in the target player. Not a
  Latin test word.
- Reading speed and wording: the Arabic editor's job.

## Traps

- Tracking or per-letter offsets that open the joins.
- A mask reveal that runs left to right on a right-to-left line.
- Fonts converted to outlines at the wrong point, losing mark
  positions.
