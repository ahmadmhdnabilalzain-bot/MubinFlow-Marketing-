# Light, shadow and reflection

Verified: 2026-12-06

## When to use

Placing or changing anything in a shot. Light is read from the plate
and the insert obeys it. Not a lighting course: the numbers a
compositor needs to match an insert.

## Read the plate

Write these five facts before touching the insert:

1. **Key direction**: clock position of the main light (for example
   "from the upper left, a window at 10 o'clock") and its height.
2. **Hardness**: shadow edge width. A hard source gives a shadow edge
   under 2 per cent of the object's height; a soft one, over 15 per
   cent. [judgment]
3. **Colour**: warm, neutral or cool, as the difference between the
   highlight and shadow neutral in RGB.
4. **Contrast ratio** between lit and shadow sides of a known object.
5. **Surface**: matte, satin or glossy, and what it reflects.

## Shadows: three kinds

- **Contact shadow** (occlusion): the narrow, dark line where the
  object meets the surface; light is blocked where surfaces meet
  [S22] (ambient occlusion is the rendering name for it). Without it
  the object floats. Starting values: blur 4 to 8 per cent of the
  object's width, opacity 35 to 55 per cent. [judgment]
- **Cast shadow**: falls on the side opposite the key (a window at the
  left throws it to the right and a little toward the camera if the
  window is behind the object). Length and direction come from the
  plate, never from a default: measure a plate object of known height,
  take shadow length divided by height, and use that ratio. Opacity 15
  to 30 per cent, blur by hardness above. With no object to measure, a
  mid-height indoor light gives 0.3 to 0.6 times the object's height.
  [judgment]
- **Sun**: length is height divided by the tangent of the sun's
  elevation. Near solar noon the zenith angle is the latitude minus
  the sun's declination [S35]. At 25 degrees north the elevation is
  about 88 at the June solstice (shadow 0.03 of the height, nearly a
  dot), 65 at the equinoxes (0.47) and 41 at the December solstice
  (1.1) [judgment, computed from S35]. A generated "hard noon sun"
  plate often has shadows its own clock cannot give: trust the plate.
- **Penumbra grows with distance**: a shadow is sharp where the object
  touches and softens away from it. One uniform blur over the whole
  shadow is the commonest tell; blur the far end 2 to 3 times the near
  end. [judgment]
- **Fill and bounce**: the shaded side picks up the colour of nearby
  surfaces; a pack beside a wooden counter takes a little warm in its
  shadow side. Add 3 to 8 per cent of the surface colour. [judgment]

Shadow colour is not black: tint it toward the plate's shadow colour
and set its darkest point near the plate's own darkest shadows.

## Reflection

- On a glossy surface a reflection of the object appears under it,
  fading with distance: start at 15 to 25 per cent, fade to zero over
  about the object's height. [judgment] It is the object mirrored about
  the line where it touches the surface (a vertical flip for a table
  seen from the front), blurred by the surface's roughness, with the
  contact point touching the object's base exactly.
- How mirror-like a surface looks depends on the angle: near grazing
  angles even a dull surface turns mirror-like [S21]. A shot from a low
  camera over a counter needs a stronger reflection than one from above.
- A matte or textured surface: no mirror reflection; a soft diffuse
  tint of colour only.
- Curved glossy products (a can, a bottle) reflect the room: reflect
  the plate's windows and lamps on the product as soft shapes, not the
  studio they were photographed in. A desk tool does this; the agent
  specifies where the highlights go.

## Rim and wrap

A thin light edge from the background onto the subject, 2 to 4 px at 10
to 20 per cent in the background's colour, ties them together. It is
the same idea as light wrap: the plate's light bleeds slightly over the
edge of the insert. [judgment] Too strong looks like a glow.

## Tests

- Direction: for a lamp, lines along each shadow (base to shadow tip)
  meet at the lamp's ground point; for the sun they meet at one point
  on the horizon line. Draw them for three objects in the plate; the
  insert's shadow line must pass through the same point.
- Value: the insert's darkest part within 3 per cent of the plate's
  blacks; its whites no brighter than the plate's.
- Neutral: grey parts of the insert within 4 levels of the plate's
  neutral in each channel. [judgment]
- Contact: a luminance dip under the base, visible at 100 per cent.

## When the standard move is wrong

- Overcast or very soft light: no cast shadow to speak of; only contact
  and a wide soft dip. A drawn shadow is the commonest error.
- Backlit plate: the front of the insert is in shade; a product shot
  bright and flat will glow. Lower the front and add an edge light.
- Neon, mixed light: two key colours; the insert takes both, one on
  each side.

## Failure modes

- A hard shadow in a soft plate.
- Shadow pointing to the light.
- A reflection that shows the studio, not the room.
- A product brighter than anything else for no reason.
