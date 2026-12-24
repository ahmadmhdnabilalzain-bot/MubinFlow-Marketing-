# Motion judgement: the few rules, each with its reason

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read before any idea is written and again when a piece feels wrong
and no number explains it. This file is how to decide; the numbers
that carry a decision out live in
[principles-as-numbers.md](principles-as-numbers.md) and
[easing-and-springs.md](easing-and-springs.md) and are not restated.
The method is drawn from a published motion-direction skill [S83]
and from the studied pieces in
[studied-motion.md](studied-motion.md); the words are ours. A file
name in code, such as `websites/monet-100.md`, is a study in
the taste library ([social](../taste/library/social/index.md) or
[websites](../taste/library/websites/index.md)).

## Decide the feeling before the property

Write one sentence: what the viewer should feel or do when the
piece ends. Only then pick what moves. The reason is practical:
position, scale and opacity mean nothing alone, and a piece built
from properties first is a list of effects.

The feeling sets the character of every move [S83]:

- Trust: even, predictable, no surprise in the curve.
- Calm: long and slow, with soft starts and stops.
- Confidence: direct, one decisive stop, no wobble.
- Urgency: short and straight; it arrives and waits.
- Delight: one overshoot, in one place, once.

The same source gives millisecond ranges for each; treat them as
starting points and take the working numbers from the duration
ladder. When the brief names two feelings, one leads and the other
is allowed one moment (a calm clinic film with one small delight on
the booking confirmation). [judgment]

## Ask who sees it, and how often

A launch film is seen once and may perform. A lower third in a
weekly series, a caption style, a loader and an end card are seen
every time, and each viewing makes the same move feel longer. The
published rule is that the more often an animation is met, the
shorter and quieter it should be [S21][S83]. So judge a recurring
element on its tenth showing: if it would irritate then, shorten it
now. This is the first reason a template and a hero piece are
judged differently
([motion-html-templates.md](motion-html-templates.md)).

## A move has a shape: prepare, act, settle

Every move that matters has three parts, and the last is where the
viewer reads. The source splits time roughly 20 to 30 per cent
preparing, 30 to 40 acting and 30 to 40 settling, and drops the
preparation for anything under about 200 ms [S83].

The junior piece is all action: things arrive and the cut comes at
the peak, so nothing is read. The studied pieces spend their time
at the two ends. `websites/monet-100.md` prepares with a counter
that climbs to 100 in the title's own face, acts by turning into
the title, and settles on one ring that says enter.
`websites/simetra-bio.md` lets a falling number do the whole
preparation and settles on the logo and one line.

When this is wrong: feedback and small recurring elements get no
preparation at all; a wind-up on a caption is noise. [judgment]

## One lead, a little support, a little life

Three layers, in falling strength [S83]:

- The lead: the one move the eye follows.
- Support: what reacts to it, at about a third to a half of its
  size and a few frames behind.
- Ambient: slow background life at a tenth to a fifth, which never
  asks for attention.

One lead per moment, and no more than two or three things in
active motion at once; ambient does not count [S83]. The reason is
that the eye follows one thing, and a second mover of equal
strength halves the first. `social/apple-airpods-pro.md` shows all
three: the product turns (lead), headlines fade up as they enter
(support), a ring pulses outward like sound (ambient).

When this is wrong: a set made to one recipe needs no layers.
`social/apple-watch.md` notes "cards fade up; nothing else moves",
and that is right, because in a range the product is the only
variable. Adding support and ambient to every card of a carousel
is the commonest way to make a series look cheap. [judgment]

## A brand moves one way

Recognisable motion is three constants: one signature curve used
for most moves, a palette of three durations, and one way of
entering [S83]. The source describes four characters with ranges
[S83]:

- Playful: 150 to 300 ms, arcs, an overshoot of 10 to 20 per cent.
- Premium: 350 to 600 ms, no overshoot, opacity plus one property.
- Corporate: 200 to 400 ms, mostly straight, almost no overshoot.
- Energetic: 100 to 250 ms, large moves, strong overshoot.

Use them to name a direction, never to choose by keyword. A dental
clinic that calls itself friendly does not get a bounce on its
prices; a luxury house that calls itself bold still sells a
seven-figure piece and moves like `social/binghatti-home.md`, with
film and thin lines of light. Pick the character from what is sold
and to whom, hold it for about nine moves in ten, and let one
moment borrow from another character for a reason you can state
[S83]. The constants become tokens
([templates-and-systems.md](templates-and-systems.md)).

## Direction says something

Upward reads as growth, downward as settling, outward as arrival,
inward as dismissal; in a left-to-right script, rightward reads as
progress [S83]. In Arabic the reading direction turns, and so does
progress: see
[method-arabic-and-gulf.md](method-arabic-and-gulf.md). A price
that drops in from above and a saving that slides away backwards
both say the opposite of what the copy says. [judgment]

## Motion has a job or it goes

A move does one of six jobs: draw attention, guide an order, answer
an action, set an atmosphere, explain a relationship, or reward
[S83]. Name the job in the specification. A move with no job is
cut, by the test in [restraint.md](restraint.md).

The studied work makes the distinction plain. In
`websites/made-good.md` the house assembles as the page moves: the
motion is the explanation. In `websites/wf-samples.md`, the
contrast piece, thumbnails animate independently of one another
and of any idea, and the study's lesson is that skill in effects
is not design.

## When the standard move is wrong

- A fade-up on everything is the default of this decade
  ([defaults](../taste/defaults.md)). It is safe and it is nobody's. Keep
  it for support and spend the lead on something taken from the
  client: the product's own movement, the shape of the mark, a
  number.
- Ease-out on entry is right until the object has weight. A heavy
  thing (a car door, a vault, a printed card landing) needs a
  slower start than the curve tables give. [judgment]
- Stagger is right for a list and wrong for a sentence; a headline
  that arrives word by word at list speed is read slower than a
  still one ([method-type.md](method-type.md)).
- More frames do not buy more quality. A two-second piece with one
  idea beats a six-second piece with three. [judgment]

## What to check first when a piece feels wrong

Work down this order and stop at the first failure; the later ones
are usually its symptoms.

1. Can the feeling be said in one sentence, and does the last
   second show it?
2. Is there exactly one lead in each moment?
3. Does each move that matters have time to settle before the
   next begins?
4. Is it one character throughout, with at most one borrowed
   moment?
5. Only now the numbers: durations, curves, step sizes
   ([faults-and-diagnosis.md](faults-and-diagnosis.md)).

An agent cannot watch a render. Feel is argued from the plan and
from sampled frames, and what frames cannot settle is marked
`viewer-or-check` ([measuring-a-render.md](measuring-a-render.md)).

## Choosing

- Rule or number: use these rules to decide what the piece should do
  and the numbers files to carry it out; when a number and a rule
  disagree, the rule wins and the number is re-tuned.
- Standard move or an exception: keep the standard move unless the
  brief gives a reason in this file's "when the standard move is
  wrong"; write the reason into the spec.
- Fix by motion or by content: if the piece feels wrong and no number
  explains it, check the content and the order of beats before
  touching the animation.
- Brand voice: a brand moves one way; choose the curve family and
  level once, then vary duration only.

Traps: a decoration with no job; a surprise exit; a feeling named
after the property is picked.
