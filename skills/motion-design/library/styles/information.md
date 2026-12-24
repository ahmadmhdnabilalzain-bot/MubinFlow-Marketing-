# Styles: information

Read when the piece teaches: a part, a figure, a place.
[Which style](index.md) says which to pick.

Code draws lettering only: a figure, drawing, object or texture named
here is made by a picture model or supplied, and code only moves it. Plain
colour fields, gradients, wipes and bars of real figures may be code.

## Blueprint and teardown

- Fits: engineering, air conditioning, cars, fit-out, a how-it-works
  for a physical thing. Not for: food or fashion. [judgment]
- Recognised by: thin light lines on deep blue or graphite, parts that
  separate along one axis with leader lines and labels, then close.
  [S50003]
- Build: parts as separate paths; move each along its axis by its own
  distance; labels by `gfx-callout`. [judgment]
- Timing: draw the outline 24 to 36 frames, separate in 18 to 24, hold
  each label 1.5 s, close faster than it opened. [judgment]
- Faults: an invented part that the real product lacks; labels
  crossing. [judgment]
- Arabic: leader lines end on the right of each label; units follow the
  figure as the Arabic sentence reads. [judgment]

## Data story

- Fits: a yearly review, a clinic's or school's real figures, a market
  explainer. Not for: figures that are not sourced. [judgment]
- Recognised by: one chart that changes state to answer a question at
  a time, one highlighted series, the number large. [S50003]
- Build: `gfx-chart`, `gfx-counter`, `data-bar-race` only when order
  change is the point. [judgment]
- Timing: a state change 15 to 24 frames, then 1.5 to 2 s still so the
  value is read. [judgment]
- Faults: an axis cut to flatter; a count-up to a round invented
  number. [judgment]
- Arabic: time still runs as the client's own charts draw it; set the
  labels and digits to the version. [judgment]

## Map explainer

- Fits: delivery coverage, branch openings, a tour route in the UAE.
  Not for: borders or disputed places; show streets or coast only.
  [judgment]
- Recognised by: a calm tilted or flat map, a route that draws, a pin
  per stop, the camera travelling with it. [S50003]
- Build: `geo-route` over a licensed map picture, its source named in
  the credits; label only places the client names. [judgment]
- Timing: camera eases long, 30 to 45 frames between stops; each pin
  lands as its name is said. [judgment]
- Faults: a place in the wrong spot; a label over the pin. [judgment]
- Arabic: place names in the client's own spelling, the label box
  sized for the longer of the two languages. [judgment]
