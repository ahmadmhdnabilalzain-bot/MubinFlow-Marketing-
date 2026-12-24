# Web hero direction: judging a hero and its picture or 3D scene

Verified: 2026-12-16

Load when a website's first screen (the hero) carries a picture, a
render, a video or a 3D scene, whether concept, plate or built page.
Pair with [sector files](sector-technology.md) for what to show and
with [design-foundations](../../design-foundations/SKILL.md) for the
layout system, type scales and phone sizes.

## What the hero must do

It tells a visitor what the page is, for whom, and what to do next, in
about one screen on a phone [judgment]. The picture serves that. A
hero picture that is lovely and leaves no room for the headline and the
button has failed its job.

## The six checks

1. **Room for the words.** The headline and the buttons need a quiet
   zone: the subject sits to one side or in the lower part, and the
   words sit on calm tone. Mark the zone on the picture before judging
   anything else. If words must overlap detail, the picture is wrong or
   needs a scrim; a scrim is a repair, not a plan [judgment].
2. **Phone-first crop.** The phone is the main viewer; judge the
   portrait crop first (about 390 by 844 px), then the wide one. Art
   direction means a different crop or image per screen, made with the
   picture element, not one wide image squeezed [S41011]. The subject
   stays in the centre third of the portrait crop
   ([imagery and motion](imagery-motion.md), crop safety). Check 320,
   390, 768, 1024, 1440 and 1920 px wide, and a phone sideways.
3. **Arabic mirror.** In an Arabic page the layout mirrors: the words
   sit on the right, the subject on the left, the eye path runs right
   to left ([RTL mirroring](../../design-foundations/space/rtl-mirroring.md)).
   Judge whether the picture still works flipped: a subject facing,
   reaching or moving one way has a direction that must follow the
   reading direction; flipped text or a flipped real object (a logo, a
   clock, a plug) is wrong, so mirror the composition, not the content
   ([Arabic and Latin type](typography-arabic-latin.md); [S3]).
4. **Contrast under text.** Measure the contrast of the real text colour
   against the real pixels under it, at the worst place, on the phone
   crop: 4.5 to 1 for body text, 3 to 1 for large text [S1]. A
   "looks fine" is not a measure. Colour rules:
   [colour](colour-accessibility.md).
5. **Motion on scroll.** Any movement that starts by itself, lasts more
   than five seconds and sits beside other content needs a way to
   pause, stop or hide it [S41010]. The page must read the visitor's
   reduced-motion setting and tone the movement down or hold a still
   [S41009]. Scroll-driven scenes: the first frame must be a complete
   hero by itself, and the scroll must never trap the page.
6. **Weight.** Pictures are most of a page's bytes [S41011]. The hero
   picture is usually the largest element on the first screen, so it
   decides the load time that visitors feel: a good value is 2.5
   seconds or less at the 75th percentile of real visits [S41007]. A
   hero picture that arrives late through script, not in the first HTML,
   delays that moment, and one small fix rarely cures it [S41008]. Ask
   for a stated file size per crop, a still poster for any video or 3D
   scene, and no 3D scene on the critical path of a phone on a slow
   connection [judgment].

## Judging a 3D or video hero

- **Poster first.** The still poster is the hero for the first second
  and for anyone whose device or setting blocks the motion; judge the
  poster as a hero in its own right.
- **One idea in motion.** One object or one move, with a reason, not a
  show of everything the tool can do.
- **Loop or end.** A loop has no visible seam; a one-shot ends on a
  complete composition, not a mid-move frame.
- **Weight of the scene.** Count the work the phone must do: file size,
  triangle and texture budget, and whether it drops to the poster below a
  chosen capability. Ask the web developer for numbers, not "fast".
- **Sound.** None by default; sound starts only after a press on a
  control that names sound.

## What to check in a still concept

- Does it fit before it differs? A software hero keeps the product: the
  real interface is the picture. A hero "free of references" is allowed
  only if the product stays: at least three of five concepts show it.
- Is it a hero, or a poster? A hero is composed for words, not for
  itself.
- Is readable text inside the picture right and needed? Interface text
  in a render is judged as text ([cg render critique](
  cg-render-critique.md), counts and layout).
- Do the brand's distinctive assets survive the crop?
- Does the subject say what the page sells? See the
  [business read](../../industry-playbooks/know-the-business.md), field 6.

## How to write the note

Criterion, evidence, change, check: "Room for words fails: the right
half holds the brightest detail where the Arabic headline will sit.
Move the subject to the left third in the Arabic build, keep a calm
tone behind the headline, and resend the portrait crop; I will measure
contrast at the worst pixel" ([critique](critique-method.md)).

## Failure modes

- Judging the wide desktop picture and shipping an unseen phone crop.
- Judging the English layout and flipping the whole picture for Arabic.
- A beautiful scene that makes the first screen slow.
- Motion with no pause and no reduced-motion path.
- Scrim, blur or a dark gradient added late to hide a picture with no
  room for words.

## Choosing

- A concept still: room for words and the phone crop. Not file weight.
- A built page: contrast at the worst pixel, motion rules, weight.
- A 3D hero: the poster, the one idea, then the weight.
- An Arabic build: mirror the composition and check direction cues.

Traps: assuming the picture can be fixed with a scrim; treating
"2.5 seconds" as a lab number when it is a field figure at the 75th
percentile [S41007]; copying a leader's motion without its restraint.
