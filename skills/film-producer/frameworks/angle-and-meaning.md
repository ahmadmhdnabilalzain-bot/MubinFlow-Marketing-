# Angle and meaning

Read to choose shot size, camera height and angle for what a shot must
say, to keep a scene readable with the 180-degree rule, and to word the
choice for a video model. Lens: [camera-and-lens-language.md](
camera-and-lens-language.md). Coverage of a scene:
`playbooks/design-coverage.md`.

Citations [S-p1-9] to [S-p1-11] are listed at the end. Judgement is
marked [judgment].

## Shot size, by what the viewer is asked to feel

Sizes are named by how a person fills the frame. The viewer is closer
as the size tightens; use the size that matches the intimacy of the
beat. [S-p1-9]

- Extreme wide (EWS): the person is a speck; place, scale, isolation.
  Hold 3 to 6 seconds; the eye needs time to read.
- Wide or long shot (WS): the whole body and the setting. Establishes
  where, who, how far apart. Hold 2 to 5 seconds.
- Medium wide or "cowboy" (to mid-thigh): action and gesture with
  setting; a walking pair. 2 to 4 seconds.
- Medium (waist up): the working size of dialogue and demonstration;
  hands visible. 2 to 5 seconds. Default for a speaking person.
- Medium close-up (chest up): conversation, trust; the default talking
  head. 2 to 6 seconds.
- Close-up (face): emotion, decision. 1.5 to 4 seconds; reserve for
  the beat that matters. [judgment]
- Extreme close-up (an eye, a stitch, a droplet): detail, craft,
  intensity; 1 to 2 seconds. In a product film, the texture shot.
- Insert: a detail of an object or hand that is not a person's face;
  a cutaway to ground the story (a watch face, a receipt).

Rule: do not play two adjacent shots of the same size and angle
unless it is a jump on purpose; change the size by at least two steps
(wide to medium, medium to close-up). [judgment]

Shot size and screen: a close-up on a 6-inch phone is as large
as a life-size head at arm's length. Social films live on the medium
and the close-up; keep the wide for the first second to say where.

## Angle and what it says

Camera height relative to the subject's eyes changes status. [S-p1-9]

- Eye level: neutral, honest, equal.
- Low angle (camera below the eyeline, looking up, 10 to 30 degrees):
  power, pride, heroism; a product elevated on a plinth; a building
  rising. Used across a film it makes the brand feel arrogant.
- High angle (looking down, 15 to 45 degrees): small, vulnerable;
  a child, a plate seen from above for food. Overhead 90 degrees: a
  map, a flat lay, a table, a ritual of hands.
- Dutch (a tilted horizon, 10 to 20 degrees): unease; one scene
  in a film, not a house style.
- Over the shoulder: a relationship; one person seen across the other.
- Point of view: the viewer becomes the character: a car's bonnet,
  a hand reaching for the menu.
- Profile: dignity, a silhouette; strong for a face with a strong
  line, weak for a face you need to read.
- Three-quarter: the most flattering, the commonest angle for a
  face and a product, because it shows front and side. [judgment]

Camera height by subject: a person at eye level is about 1.55 to 1.70 m;
a seated person 1.1 m; a child 0.9 to 1.2 m. Shoot a child at the
child's eye level, not from standing height, to avoid a patronising
look. Shoot a product at its "dignity height": a bottle from slightly
below its shoulder so the label reads; a cake from 30 degrees above.

## Composition

- Rule of thirds: place the eyeline on the upper third line; a face
  looking into the frame has "look room" on the side it faces.
- Headroom: a medium close-up leaves a small gap above the head
  (about 5 to 8 per cent of the frame height); too much looks
  small, too little feels oppressive. [judgment]
- Leading lines and frames within frames (a doorway, a mashrabiya):
  carry the eye to the subject; useful in architecture and hospitality.
- Symmetry and centred frames: formality, ritual, calm; strong for
  Gulf architecture, a majlis, a luxury reveal.
- Negative space: leave room for a headline, a logo; say where in the
  prompt.
- Vertical 9:16: a subject in the middle 60 per cent; the top 14
  and bottom 20 per cent are covered by the interface (see
  platform-specs). [judgment]

## The 180-degree rule

Draw a line through two characters (or through the direction of
movement). Keep the camera on one side of that line for the whole
scene; then left and right of the screen stay the same for each
person, and travel stays in the same direction. Crossing the line
without a reason flips the geometry and confuses the viewer. [S-p1-10]

- To cross safely: show the move (the camera travels across in
  view), cut to a neutral shot on the line (a head-on or a wide),
  have a character move across the line so the line itself moves, or
  cut to an insert and return.
- 30-degree rule: a cut between two shots of the same subject needs
  at least 30 degrees of camera change, or the cut looks like a
  mistake (a jump cut). [S-p1-10]
- Match on action: cut mid-movement (a hand reaching, a door opening)
  and the cut hides. Keep the same speed and direction of the
  movement across the cut.
- Screen direction of travel: a car leaving frame right enters the
  next shot from the left; a car repeated right-to-right reads as a
  U-turn.
- Eyeline: two people talking must look at each other from opposite
  sides of the frame: A looks right, B looks left. Matching eyelines
  tell the viewer they are in the same space.

A model does not know the line. When you cover a dialogue with
models, plan the two singles from the same side, and state the
screen direction in each prompt: "she looks to the right of frame".
See `playbooks/dialogue-and-action-coverage.md` (being written in
round 62).

## Words a video model obeys

The `generation-specialist` file `frameworks/camera-and-motion-words.md`
lists the shot sizes and positions each maker supports; read it before
you write. Write:

- Size: the lexicon word first ("medium close-up"), then what it
  includes ("from the chest up, the cup in the lower third").
- Angle: "low angle, camera at knee height, looking up at the bottle";
  "overhead, camera directly above the table, 90 degrees".
- Eyeline and direction: "she looks to the right of frame; the
  taxi travels left to right".
- Composition: "centred and symmetrical", "subject in the left
  third, the empty right third kept clear for a headline".
- Continuity: repeat the size words in the next shot of the same
  scene only when the size repeats.

## When the standard move is wrong

- A low angle for a food or a baby product reads as threatening.
  Shoot from the child's height and a 30 degree look down on food.
- Three-quarter for a person who must look direct and trusted (a
  doctor, an adviser): use a frontal medium close-up at eye level.
- A symmetrical frame fights a vertical subject in 9:16; use a
  slight off-centre.

## What to check first when the cut does not read

1. Left and right swap between shots: the line was crossed.
2. The cut feels like a jump: change size or angle more.
3. The viewer cannot tell where people are: the establishing wide is
   missing; add it in the first 2 seconds.
4. The eyelines do not meet: flip one single's look direction.

## Sources used in this file

- [S-p1-9] Shot size and angle vocabulary: the film-language
  standard texts (Bordwell and Thompson, Film Art).
- [S-p1-10] The 180-degree and 30-degree rules: Arijon's Grammar of
  the Film Language, and the ASC manual.
- [S-p1-11] The rule of thirds is a convention [judgment]; no
  source is claimed for it.

## Choosing

- **Close-up** fits an emotion or a product detail; **wide** fits place
  and scale; **medium** fits a person doing something. Pick by what the
  viewer should feel, not by habit.
- **Low angle** fits power or size; **high angle** fits smallness or
  overview; **eye level** fits trust. A tilt fits unease and is rarely
  right for a brand.
- **Keep the 180-degree line** fits any conversation or action; **cross
  it** only with a cut-away, a move across the line on screen, or a
  deliberate break.
- **Plain words for a video model** fit every shot request; poetic
  adjectives are the near alternative and are rejected because a model
  obeys named shot size, angle and move (see "Words a video model obeys").

## Traps

- A tilt used for energy that reads as a mistake.
- Reversing the line between two shots of one dialogue.
- A rule of thirds applied to a face the platform's buttons cover.
