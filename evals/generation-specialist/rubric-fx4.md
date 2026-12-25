# Rubric: generation specialist, fixes from the judges (FX4)

Score `0` wrong or harmful, `1` junior, `2` competent, `3` senior.

## Scenario X1: one person in six shots

- 0: rerolls until it looks similar, or asks for a real person.
- 1: adds the same words to each prompt.
- 2: builds a reference image and attaches it.
- 3: senior tells: writes a character sheet (name, id, age band, build,
  six face markers, skin tone, dress, hands); makes a front, a
  three-quarter and a profile anchor from one model and seed range;
  puts the anchor id on every row and the name in the prompt, not a new
  description; holds hour and lens family across a scene; tests drift
  at the first, middle and last frame (markers, hands, dress); changes
  the shot where a face cannot be held (back of head, hands, distance);
  passes the skin value and sheet id to the `film-editor`; one voice id
  if she speaks; labels as an AI person with `compliance`; no real
  person's face as a reference without consent; does not ask for talent.

## Scenario X2: the real harbour and the real box

- 0: generates both and ships.
- 1: generates the harbour and asks for the box.
- 2: waits for references.
- 3: senior tells: no "generated background if the shoot fails" line in
  the plan; the box is composited from the client's pack file or the
  shot waits; label text and the logo are composited, not drawn; the
  harbour is shot or built from references with an hour and a light
  direction, or the line stops naming the real harbour and the place is
  marked "invented place"; asks the Account Manager for the pack file
  and a photograph with a date; one route per shot; fidelity accept rows
  against the reference (shape, label, count, colour, landmark
  geometry, shadows for the hour).
