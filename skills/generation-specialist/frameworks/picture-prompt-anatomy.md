# Picture prompt anatomy: what each model responds to

Verified: 2026-12-06

Use when writing the `promptData` of a picture asset. Not for film (see
[film prompt anatomy](film-prompt-anatomy.md)). The two models read prompts
differently: GPT Image 2.6 treats a prompt as a spec with constraints;
Nano Banana 2.1 (cartoon characters only) reads a described scene with a
strong verb. Writing one
model's habit into the other is the commonest wasted attempt [judgment].

See also: [picture lessons](picture-lessons.md).

## What both want

1. The use first: "a product photograph", "an advertisement", "a poster
   background": the use sets the register [S1][S3].
2. Visible facts, not mood: materials, light, colour, medium, framing,
   texture. For wide, rainy, low-light or neon scenes give scale, weather
   and colour, not only the mood word [S1].
3. People by body framing, scale, gaze and what the hands do: "full body,
   feet included", "looking down at the open book", "both hands around the
   cup" [S1]. Never a crowd (see [fault catalogue](fault-catalogue.md)).
4. One change per iteration, and a repeat of what must stay [S1][S3].
5. The ratio is a setting in the plan block and a field in the call;
   the prompt text never states it, not even as "vertical". The
   mini-example's 9:16 sits in its settings line [method N6](prompt-method.md).
6. Space for words left clean and described: "the top third is plain
   cream, empty, no text". The renderer lays the words on.

## GPT Image 2.6: the spec

Order: define the result; scene; subject; details; constraints, as labelled
sections when the request is complex [S1]. Short prompts, paragraphs or
JSON-like lists all work; choose the one easiest to read and update [S1].

- Photographs: ask for "photorealistic" or "real photograph" in words, then
  framing and texture. Camera and lens words are cues for appearance, not a
  simulation [S1]. Name imperfections you want kept: "real skin texture, no
  heavy retouching" [S1].
- Edits: "change only X", then a list to preserve: identity, geometry,
  layout, lighting, labels, camera angle, surrounding objects [S1]. For a
  local edit, a marked-up overlay (`markup`) with the same pixel size as the
  first image shows where; omit `mask` when sending it [S1].
- References: number each one and give its purpose: subject, style,
  clothing, background; say how they combine [S1].
- Exclusions go in the prompt as plain statements: no extra text, no logos,
  no watermarks [S1].
- `complexity`: leave at the default for open briefs; low for a single
  targeted edit (it keeps the rest intact); when the prompt already fixes
  layout and style, a higher setting changes little [S1].
- `quality`: medium for ordinary stills; high where fine texture or small
  detail must read; xhigh or max only when a lower setting measurably fails
  the accept rows [S1][S2]. Change quality or complexity, never both at
  once, and repeat the request to compare how often it passes [S1].
- Transparent assets: set the background to transparent and the format to
  PNG or WebP; check the decoded alpha channel, not the preview [S1].

## Nano Banana 2.1: the scene (cartoon characters only)

- Start with a strong verb for the main operation: create, edit, place,
  remove, combine [S3].
- Text only: Subject + Action + Location and context + Composition +
  Style, written as a narrative, never a keyword list [S3].
- With references: the reference images + the relationship instruction +
  the new scenario: "using image 1 as the product and image 2 as the
  palette, place the product on..." [S3]. Assign each slot a role; up to 14
  references, with up to 4 characters and 10 objects held [S5][S23].
- Say what you want, not what you do not: "an empty street" rather than "no
  cars" [S3].
- Camera and light as a director would: low angle, aerial, a three-point
  softbox set-up for a product [S3].
- Conversational edits: say what changes and what stays exactly the same;
  the model can edit a named part (a shirt colour) without a drawn mask
  [S3][S24].
- Thinking: leave at the default; raise to high only when results are
  nonsense, an infographic is complex, or grounding meets spatial logic
  [S4][S5].
- Grounding: for a real landmark, name it and ask that its details be
  accurate to reality; never for a person [S4].
- Words in the picture: the maker supports them; the agency does not ask
  (SKILL.md, principle 5).

## A mini-example, one job on both models

Job: the real tin of Rimal's Yemeni blend, from the client's photo, on a
stone counter, window light from the left, top third left empty.
Settings (plan block, set in fields, never in the prompt): ratio 9:16.

For GPT Image 2.6 (spec, with constraints):

```
Product photograph for an advertisement.
Scene: a pale stone kitchen counter, morning window light from the left.
Subject: the tin in image 1, exactly as shown, centred in the lower half.
Details: soft shadow to the right, a single ceramic cup beside it, no steam.
Constraints: keep the tin's shape, lid and label unchanged; the top third
is plain warm cream and empty; no extra text, no logos, no watermark.
```

For Nano Banana 2.1 (a new cartoon character, scene with roles; a
product photograph goes to GPT Image 2.6 above [S42]):

```
Create a cartoon illustration. Using image 1 as the mascot,
a round coffee tin with a friendly face, place it, unchanged, in the lower
half of a flat-colour kitchen counter scene lit from the left, one cup
beside it. The top third is a plain warm cream wall, left empty. Soft
shapes, clean outlines, no text.
```

Both ask for the subject "as shown": a promise the model keeps only in part, so
the asset's accept rows check the label against the client's photo (see
[accept rows](accept-rows.md)) and the plan names the composite as the
fall-back ([composite or generate](../playbooks/composite-or-generate.md)).

## When the standard prompt is wrong

- Long keyword stacks ("8k, masterpiece") help neither model; they crowd
  out the facts [judgment].
- A prompt that works on a draft at one size can fail at the final size or
  variant: re-test the chosen prompt at delivery settings [S23].
- A model that rewrites a short prompt on its own: write a full request so
  nothing is rewritten for you [judgment].

## Choosing

Pick the prompt form by the model the job is routed to:

- Text in the picture, a layout, a count, a brand colour: GPT Image
  2.6 and a spec with constraints in order.
- A cartoon character in a scene (the only use this pack allows for
  Nano Banana 2.1): a described scene with a strong verb.
- A real product or place that must match a photograph: neither prose
  style is enough; use a reference with a role
  ([reference roles](reference-roles.md)) and a fidelity check.
- A poster with Arabic: test the model on the exact line first
  (`playbooks/arabic-text-model-test.md`); put live type over it if
  it fails.
- Near alternative: one prompt for both models. Wasted; the file's
  rule is that one model's habit written into the other is the
  commonest wasted attempt.

## Decision rule

Choose the model by the job, then write in its form. If the second
attempt fails the same way, change the layer (`fault-causes.md`),
not the adjectives.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Runway's page lists Nano Banana 3 at 4 credits for 1K, 6 for 2K, 12 for 4K
  and 35 for 8K, a credit costing $0.01; a second vendor's price for
  comparison, not the product's [S16408].
