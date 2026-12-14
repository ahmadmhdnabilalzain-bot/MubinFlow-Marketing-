# Choreography and the hierarchy of a frame

Read when more than one element moves in a frame or a scene. It
decides what moves first, what waits, in which direction, and what
stays still. Curves are in [easing-and-springs.md](easing-and-springs.md);
the limit of two simultaneous animated items and reading-time holds
are at home in video-editing `motion-and-titles.md`. This file
refines the limit into a rule about groups.

## Rank first

Before a frame is animated, rank every element on it.

1. **Lead**: the one thing the viewer must see in this beat. One per
   beat. It moves first, largest, and with the longest duration of
   the beat.
2. **Support**: reads second. Moves after the lead has begun,
   at 60 to 80 per cent of the lead's amplitude.
3. **Ground**: background, texture, decoration. Still, or a slow
   drift of at most 1 per cent of frame width per second. [judgment]

Done when every element in the spec has a rank and a frame in. Motion
is the loudest signal in a frame: an element that moves outranks any
still element however large, so ground elements never move at
lead speed. Research on animated charts also endorses staging, and
anticipation, to direct attention [S36].

## One thing at a time, unless grouped

A **group** is a set of elements that start within 4 frames of each
other, share one direction, one curve and one duration. A group counts
as one moving thing. The viewer can follow one group at a time plus one
small secondary change. [judgment]

- Two groups moving in different directions at once: not allowed. Stagger
  them by at least the lead's 50 per cent point.
- A group of more than 6 items: split into two groups of 3 at most
  2 beats apart.
- Allowed together: a lead group and a ground drift; a lead group and
  a single colour or opacity change under 6 frames.

## Stagger

When siblings enter one after another, the gap is the stagger.

- Gap `g` = 2 to 4 frames at 30 fps (70 to 130 ms) for 3 to 6 items.
  [judgment]
- Total spread `(n - 1) x g` at most 18 frames. If it is more, cut
  `g` to 2 (not under 2: one-frame offsets read as a single
  group with a glitch) or split the group.
- The order is reading order: top to bottom for a list; left to right
  for English; right to left for Arabic. The mirror rule for right-to-left
  is at home in video-editing `motion-numbers.md`; a bilingual
  screen follows the speech language.
- Easing is the same for every sibling; only the delay changes. A
  stagger with different curves per item looks like a fault.
- Each sibling holds still on arrival for the group's reading time
  before the next group starts ([kinetic-type.md](kinetic-type.md)).

## Direction and the spatial model

The frame is a place. Things come from somewhere and go somewhere,
and the viewer builds a map of that.

- An element exits along the axis it entered on. A card that
  slides in from the right leaves to the right or continues
  left in the same line of travel; never a surprise exit from the
  bottom. The platform guidance for interfaces says the same: if a
  view slides down to appear, people expect to dismiss it upward [S20].
- A piece with a left-to-right story (before, then after; step 1 to
  step 3) advances along that axis for every scene. Reverse it only for
  a right-to-left language.
- A new element that grows out of an old one (a card from its
  thumbnail) starts at the old one's box and scale, so the eye
  follows the transformation instead of finding a new object.
- Parallax: layers move at speeds proportional to depth. Foreground
  1.0, mid 0.6, far 0.3 of the camera move. [judgment] Never move
  the lead layer slower than the ground.

## Entrances, exits and overlap

- Entrances: ease out (decelerate), exits: ease in, 70 to 80 per cent of
  the entrance length (easing file).
- Sequence: the next lead begins when the previous lead's exit has
  covered 60 to 70 per cent of its path, so the beats overlap. A full
  stop between every beat is slow; full overlap is a collision.
- A scene's exit and the next scene's entrance are chosen together
  ([transitions.md](transitions.md)).
- Hold: after the lead settles, nothing else new moves for the reading
  time of the lead's text (video-editing `motion-numbers.md`); at
  least 4 frames for non-text. [judgment]
- A beat has an entry, a hold and an exit. Spec all three or the exit
  is left to chance.

## Motion budget

Count frames in which a lead is still moving (not settled to 99 per
cent). For an explainer or an advert, aim for 30 to 50 per cent of the
frames; over 60 per cent reads as busy; under 15 per cent as a slide
deck, unless the brief wants calm. [judgment] The measure is a frame-
difference series (measuring-a-render.md).

## The beat sheet

One row per beat, before the specification
([motion-specification.md](motion-specification.md)): beat, frame
range, lead, supports, ground, still elements, entry direction, exit
direction.

Worked mini-example, Daleel Home Care, 9:16, 30 fps: beat 2, frames 45
to 90. Lead: the line "AC service, same day" (12-frame rise 36 px,
standard decelerate). Supports: three service chips, group, stagger 3
frames, spread 6 frames, 24 px rise, 9 frames, start at frame 51.
Ground: a gentle 1 per cent zoom of the photo. Still: logo, phone number.
Exit: frames 84 to 90, chips and line fade together in 6 frames; the
next beat's lead starts at frame 87.

## Failure modes

- Everything arrives on frame 0 of the beat: no hierarchy.
- The caption lands after the thing it names (the lead should lead).
- Stagger reading the wrong way for the language.
- A support that is bigger or faster than the lead.
- The exit of beat N and entrance of beat N+1 cross on screen
  (overlap more than 8 frames while both are text).

## Choosing

- Group or stagger: a group (start within 4 frames, one direction, one
  curve) for items that belong together, such as three service chips;
  a stagger for a list the viewer reads in order. Not a stagger for
  more than six items: split into two beats.
- Stagger gap: 2 frames for a tight set of icons, 3 to 4 for lines
  of text; under 2 frames it reads as one group with a glitch, over 4
  the spread passes 18 frames and the viewer waits.
- Overlap or full stop between beats: overlap at 60 to 70 per cent of
  the exit for an advert or explainer; a full stop for a legal line, a
  price or a chapter break, where the viewer needs to settle.
- Parallax or none: parallax gives depth to a photograph with clear
  foreground and background and a calm brand at level 3 or above; it
  does not fit level 1 or 2 work, text over photos, or any live page
  where a reduced-motion visitor will meet it. On the web, turn
  parallax off when the setting is on [S16001][S16002].
- Direction in a bilingual piece: follow the language of the speech;
  when Arabic leads, the whole spatial model mirrors (stagger, wipes,
  story axis), and a number sequence keeps its own order.
- Live page against video: on a scroll page the viewer's scroll is the
  clock, so choose scroll-linked motion for a story and scroll-
  triggered motion for a reveal; keep one lead moving per screen.

Traps: a lead group that is not first; two groups moving in opposite
directions; a stagger direction copied from English into an Arabic
piece; a motion budget above 60 per cent measured on the render.
