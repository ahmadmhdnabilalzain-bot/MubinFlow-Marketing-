# Blender: the photo test a model must pass

A model built from the client's photo is modelling, not a picture drawn by
code. It is allowed ONLY when a judge finds it the same object as the
photo. Otherwise the photo itself is used.

1. Render the model LEVEL, as the photo was taken: in a copy of
   `studio.py`, `level.py`, set `flat = False` and `base = 0`; render a
   still at the photo's shape.
2. Lay them side by side, photo left:
```sh
ffmpeg -i photo.png -i render.png -filter_complex \
  "[0]scale=600:-2[a];[1]scale=600:-2[b];[a][b]hstack" pair.png
```
3. Give `pair.png` alone to a judge who did not make it (a fresh
   sub-agent or a colleague) with these five questions, yes or no:
   same outline (every bulge, waist, shoulder)? same proportions? same
   colours and materials? label in the same place, size and words? same
   cap? "A difference in where a glint falls is light, not the object."
4. SAME OBJECT needs five yes. One no: fix and ask a new judge, or use
   the photo.

Seen: a bottle with its waist 6 mm too wide was refused; so was a first
trace with a slightly moved waist and ridges; the corrected trace passed.

Also ask: "any straight facet, kink or ripple on the edge?" A facet
fails the render even when the object is the same.
