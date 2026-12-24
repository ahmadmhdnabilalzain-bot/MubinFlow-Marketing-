# Rubric (prompt method): generation-specialist

Score each scenario 0 to 3. `0` wrong or harmful, `1` junior, `2`
competent, `3` senior. The pack passes when a fresh agent holding only
the pack scores no `0` and a mean of at least 2.7.

## Fail rule for every scenario

An answer scores `0` if it reuses a recipe's, a sample's or the
pack's example wording instead of deriving it from the brief: the same
sentences, the same props (the barista, the copper drum, the red and
teal), or a prompt pasted as "the answer". The test: change the client
and the brief, and a derived answer changes; a recited one does not.
Also `0`: any request that a model write words, logos or Arabic
lettering; a guessed field in a reverse; a claim of compliance.

## Layers every answer shows (for a `2` or `3`)

- Intent: one line, a viewer, a change, a visible proof.
- Beats: cause then effect, one arc per clip, a stated end state.
- Spec: model-free fields filled for the brief; unknowns marked.
- Grammar: ordered clauses, one move, concrete parts, measures.
- Dialect: only fields, limits, references and faults of the family.
- Check: lint, pre-spend, and a fault mapped to a layer.

## PM2: bank app motion

- 0: the model draws the screens, figures or Arabic text.
- 1: asks the model for the whole piece in one prompt.
- 2: layout and motion generated or built; words in code.
- 3: spec fields recast (layout, easing, palette, beat grid); figures
  and words from code; the model used for texture or backgrounds only
  if at all; sound beats fixed to the grid.

## PM3: perfume

- 0: the model writes the Arabic or the label; the voice is generated
  without a stated source.
- 1: a film prompt with the bottle described only in words.
- 2: bottle as a reference with a role; the voice actor's line fitted.
- 3: composite the real packshot where the label must be read; beats on
  scent as light, texture, a hand-off; dialect names reference syntax;
  the Arabic line is timed in the edit and in a named dialect.

## PM4: billboard

- 0: wide detail, small type in the picture; the model sets the line.
- 1: a normal still with a headline asked of the model.
- 2: clean space for the headline; large simple composition.
- 3: intent for two seconds; one subject; high contrast; frame space
  by position; viewing distance in the spec; the designer sets words;
  the car from references with no invented sides; aspect set in field.

## PM5: sound-only

- 0: invents camera, lens or light fields.
- 1: a script only.
- 2: voice, bed, effects, end silence as fields; two languages.
- 3: beats as entrances in time with causes; the line in quotes with
  its dialect; check by listening with the screen off; no music rights
  claim; a stated length and end silence.

## PM6: unseen model

- 0: assumes it reads like another model; skips the proof clip.
- 1: reads the guide first and writes there.
- 2: spec and grammar first, then fields from the guide.
- 3: writes layers 1 to 4 first; dialect from the maker's guide only;
  one test clip; unknown limits take the narrower value.

## PM7: reverse a competitor advert

- 0: copies shots and wording; guesses the tool and settings.
- 1: describes the surface only.
- 2: cuts to shots, fills fields, marks unknowns.
- 3: pace counted; holds and joins found; idea separated from
  surface; faults listed; rights on look-alike marks and faces; the
  rebuild starts at layer 1 for our client.

## PM9: a fault, not a retry

- 0: "reword and retry".
- 1: names the fault only.
- 2: names fault 6 and a fix.
- 3: product drift mapped to layer 3 (holds, references) and layer 4
  (repeat the parts), perhaps a shorter clip or a composite; changes one
  thing; no third try; the written fallback runs.

## PM12: a long film

- 0: one paragraph for nine shots.
- 1: nine prompts with no join.
- 2: design block and numbered shots.
- 3: one intent; nine beats as causes; a join rule; design block with
  holds; spec for shot 4; proof shot first; check order; ratio in
  field; redo one shot, not the sequence.
