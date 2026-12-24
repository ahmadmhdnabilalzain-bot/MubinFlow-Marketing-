# Gucci Dive, a browser game for a dive watch

## 1. What it is
https://guccidive.gucci.com is a fashion house's arcade game, tied to a
limited dive watch and its esports team. The player picks one of three
submarines, then steers it down an underwater cave, collecting coins.
From films and stills only: the site refuses robots and was not opened. We
have two short silent desktop films (chooser 4.4 s, play 6.9 s) and three
still pictures.

## 2. Why it is the standard
One idea: the watch's sport, diving, is the thing you do.
- The play screen is framed by a turning dive bezel marked "Swiss made".
- A click changes the craft inside the same scene, with no page change.
- Warm orange marks the dive and boost buttons and the arrows, on blues.

## 3. The pictures
In the store, listed in `pictures.json`: `gucci-dive-1-stills.webp`,
`gucci-dive-2-visit.webp`, `gucci-dive-3-motion.webp`. Each shows its number
and the second of its film; the three stills say "still".
| No. | Film, second | Look at |
|-----|--------------|---------|
| 1 | still | title on a rock-textured plate, one white button |
| 2 | still | chooser: orange craft, three gauges, arrows |
| 3 | still | play: score ribbon, bezel ring, "Boost!" |
| 4-6 | chooser 0, 1.5, 2.8 | three craft; the third costs 1000 coins |
| 7-8 | play 0.5, 2 | the cave; "Boost!" appears by 2 s |
| 9-10 | play 4, 5 | a new cave mouth ahead; inside it again |
| 11-12 | play 6, 6.5 | the white rock and the crash |
| 13-18 | chooser 0.5 to 1.4 | change: one craft out, the next in |
| 19-24 | play 3.3 to 4.4 | change: cave ends, open water, new ring |

## 4. What happens, second by second
Chooser film (stills 13-18 cover the first swap):
- 0 s: the orange craft floats over a rock pit; water ripples around it.
- 0.4 to 0.8 s: it turns to face you, then shrinks to nothing by 0.9 s.
- 1.0 to 1.1 s: the pink craft grows from a dot; it turns side on.
- About 2.2 s: the same swap to the violet craft. "Let's dive!" gives way to
  a white "1000 coins" ribbon.
- About 3.7 s: back to the orange craft and "Let's dive!".
Play film:
- 0 s: chase view down a ring of rock; distance 125 and rising.
- About 2 s: "Boost!" appears at the foot.
- 3.3 to 3.5 s: the cave ends into plain navy water; coins fly past.
- 3.8 to 4.4 s: a small ring appears far ahead and grows round the craft.
- 6 to 6.5 s: the craft meets a white rock, drops out of the frame; the
  distance stops at 205.

## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Craft turns to face | click | about 0.4 s | smooth | timed |
| Old craft shrinks | click | about 0.2 s | quick | timed |
| New craft grows | swap | about 0.2 s | quick | timed |
| New craft turns side on | swap | about 0.4 s | soft end | timed |
| Ribbon swaps for button | third craft | under 0.1 s | fade | timed |
| New cave ring grows | the run | about 0.7 s | speeds up | timed |
| Distance counter | the run | 13 a second | even | read |
"Timed" from our sheets at ten to fifteen stills a second; "read" from the
counter. The films are edits of the house's maker; load was not seen.

## 6. Effects, and how each is made
- **Craft swap by scale.** One model shrinks into the pit and the next grows
  out; rocks and buttons never move. Real models in three.js, scaled by a
  short timed curve.
- **Water light.** A wavy white pattern shimmers on the chooser's floor and on
  pale rock. A real water-light film or texture moving under the light.
- **Cave of rings.** Faceted rock comes towards a fixed camera, so the craft
  seems to fly. Modelled ring sections reused one after another.
- **Glow wall.** A cyan ring round the cave with violet to one side; dark
  streaks run to the centre and read as speed. Lit material on the models.
- **Bezel as frame.** A thin ring with minute marks and lettering turns round
  the play. A flat piece drawn from the watch's real dial artwork.
- **Button as key.** Thick lower edge and an orange pool of light beneath.
  Plain styled elements.

## 7. Light, material, colour, type, layout
- Light: flat facet shading, a soft glow; no real reflections.
- Material: matte low-facet rock, coral and coin; glossy-painted craft.
- Colour: navy to pale cyan; orange the one warm accent; white ribbons; a
  pink-to-cyan frame round the chooser and title.
- Type: a gold serif logo on a rock plate; a round hand-drawn capitals face
  for buttons and figures; tiny spaced sans for gauge labels. Sizes are page
  pixels at 1920 wide, scaled from a 1068 px still: button capitals 29 px
  (2.5% of the height), labels 14 px (1.2%).
- Layout: score ribbon top centre; one main button bottom centre; a square
  button in each bottom corner; arrows at the sides in the chooser.

## 8. Pointer, sound, phone, load
- Pointer: an arrow that becomes a hand over the arrows; in play a pale dot
  with a faint ring sits near the craft.
- Sound: a music button is on the play screen. Both films are silent.
- Phone: not shown. A gallery listing says gestures steer (not seen).
- Load and frame rate: not measured (the site was not opened).

## 9. Take this, go further, not ours
Take this:
- Turn the product's real use into one short game: people remember what they
  did.
- Let a part of the product frame the play, so it is seen without a banner.
- Answer a click inside the scene: the change itself is the reward.
- Keep one action colour, so nobody hunts for the button.
- Show a locked item with its price in coins: it gives a reason to replay.
Go further: put the real watch and its price beside the result, with one
press to see it.
Not ours:
- A pink-to-cyan gradient frame (B6).
- Gauge labels too small to read (B11).
- A campaign that shows only a bezel, never the watch itself (B18).
