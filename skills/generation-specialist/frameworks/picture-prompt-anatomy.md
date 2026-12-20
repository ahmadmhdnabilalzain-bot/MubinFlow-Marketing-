# Picture prompt anatomy: what Nano Banana 3 responds to

Verified: 2026-12-20

Use when writing the `promptData` of a picture asset. Not for film (see
[prompt method](prompt-method.md)). Nano Banana 3 reads a described scene
with a strong verb; a layout is stated in order, in English only
([rule](arabic-in-images.md)).

See also: [picture lessons](picture-lessons.md).

## What it wants

1. The use first: "a product photograph", "an advertisement", "a poster
   background": the use sets the register [judgment][S3].
2. Visible facts, not mood: materials, light, colour, medium, framing,
   texture. For wide, rainy, low-light or neon scenes give scale, weather
   and colour, not only the mood word [judgment].
3. People by body framing, scale, gaze and what the hands do: "full body,
   feet included", "looking down at the open book", "both hands around the
   cup" [judgment]. Never a crowd (see [fault catalogue](fault-catalogue.md)).
4. One change per iteration, and a repeat of what must stay [judgment][S3].
5. The ratio is a setting in the plan block and a field in the call;
   the prompt text never states it, not even as "vertical". The
   mini-example's 9:16 sits in its settings line [method N6](prompt-method.md).
6. Space for words left clean and described: "the top third is plain
   cream, empty, no text". The renderer lays the words on.

## The scene

- Start with a strong verb for the main operation: create, edit, place,
  remove, combine [S3].
- Text only: Subject + Action + Location and context + Composition +
  Style, written as a narrative, never a keyword list [S3].
- With references: the reference images + the relationship instruction +
  the new scenario: "using image 1 as the product and image 2 as the
  palette, place the product on..." [S3]. Assign each slot a role; up to 14
  references, with up to 4 characters and 10 objects held [judgment].
- Say what you want, not what you do not: "an empty street" rather than "no
  cars" [S3].
- Camera and light as a director would: low angle, aerial, a three-point
  softbox set-up for a product [S3].
- Conversational edits: say what changes and what stays exactly the same;
  the model can edit a named part (a shirt colour) without a drawn mask
  [S3][judgment].
- Thinking: leave at the default; raise to high only when results are
  nonsense, an infographic is complex, or grounding meets spatial logic
  [judgment].
- Grounding: for a real landmark, name it and ask that its details be
  accurate to reality; never for a person [judgment].
- Words in the picture: the maker supports them; the agency does not ask
  (SKILL.md, principle 5).

## A mini-example

Job: the real tin of Rimal's Yemeni blend, from the client's photo, on a
stone counter, window light from the left, top third left empty.
Settings (plan block, set in fields, never in the prompt): ratio 9:16.

```
Create a product photograph for an advertisement. Using image 1 as the
tin, place it, exactly as shown, in the lower half of a pale stone
kitchen counter in soft morning window light from the left, one ceramic
cup beside it, a soft shadow to the right. The top third is a plain warm
cream wall, empty. Keep the tin's shape, lid and label unchanged; no
extra text, no logos, no watermark.
```

The prompt asks for the subject "as shown": a promise the model keeps only in
part, so
the asset's accept rows check the label against the client's photo (see
[accept rows](accept-rows.md)) and the plan names the composite as the
fall-back ([composite or generate](../playbooks/composite-or-generate.md)).

## When the standard prompt is wrong

- Long keyword stacks ("8k, masterpiece") do not help; they crowd out the
  facts [judgment].
- A prompt that works on a draft at one size can fail at the final size or
  variant: re-test the chosen prompt at delivery settings [judgment].
- A model that rewrites a short prompt on its own: write a full request so
  nothing is rewritten for you [judgment].

## Choosing

- A layout, a count, a brand colour: state them in order, in plain
  English; the words themselves are laid by the renderer.
- A new scene or a series: a described scene with a strong verb.
- A real product or place that must match a photograph: prose is not
  enough; use a reference with a role ([reference roles](reference-roles.md))
  and a fidelity check.
- A poster with Arabic: the renderer lays the type over the picture
  ([rule](arabic-in-images.md)).
- Near alternative: one prompt reused across sizes. Wasted; re-test the
  chosen prompt at delivery settings.

## Decision rule

Write the prompt in the model's form. If the second
attempt fails the same way, change the layer (`fault-causes.md`),
not the adjectives.
