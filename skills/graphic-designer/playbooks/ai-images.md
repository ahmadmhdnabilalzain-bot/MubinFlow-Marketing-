# Playbook: AI image generation and retouching

Verified: 2026-12-14 (platform label pages re-read today; see the
[vendor reads](../library/d78/vendor-reads.md)).

## Trigger

A brief needs imagery that cannot be shot or bought: backgrounds,
textures, concept visuals, extensions, object removal or variations.
For a new social-media client you write the final prompts after payment
and intake ([image prompts](image-prompts-after-intake.md));
pictures are made once the plan is approved. We send no quote.

## Inputs

`creative-direction` (look and mood), `brand-guidelines`, style references,
licence rules from the client, platform labelling rules.

## Steps

1. Decide if AI is right. Do not use AI for: the logo or core brand
   asset (ownership of a raw generated mark is uncertain; `compliance`
   says for the UAE); photoreal people
   shown as real customers, doctors or staff; evidence images
   (results, before and after); news-like scenes. Done when the use is
   recorded as background, texture, concept or edit.
2. The tools are fixed: every generated picture is made through fal
   with Nano Banana 3, Flux 3.1 or Muse Image 2, chosen by kind of
   picture (Nano Banana 3 where parts are lifted out) (owner, 4pc,
   4ud, 4qi); the generation specialist runs it. No other picture
   maker is used. No Arabic and no logo in any
   image prompt (4qg, 4r).
3. Write the prompt as a spec: subject, setting, composition and crop
   (leave a quiet area for text), lens and light, palette in colour
   words and hex hints, style anchors; negative terms if supported.
4. Keep consistency: reuse the same prompt skeleton, reference images
   and, where supported, seeds. The model accepts up to 14
   reference images [S59]. Save every prompt, settings and output ID.
5. Make at most two, the request written to pass (4k); reject on a
   checklist: hands, text in
   the image, brand marks, distorted objects, culturally wrong details
   (dress, architecture, script), plastic skin.
6. Retouch generated output as you would a photo (photo framework):
   fix artefacts, set the colour to the palette, add real text as live
   text, never rely on generated text.
7. Rights: record the tool, plan, date, prompt, and the vendor's
   commercial terms. Keep Content Credentials (the C2PA provenance
   standard [S30]) intact; Adobe's guidelines forbid removing,
   altering or disabling them [S19714].
8. Disclosure: Meta applies an AI info label automatically to ads made or
   significantly edited with its tools, and to third-party output it detects
   through C2PA metadata [S19709]; YouTube requires creators to disclose
   realistic altered or synthetic content with the AI use setting in Studio
   [S19711]; Google Ads allows labels inside creatives and rolls out an AI
   label setting from July 2026; it guarantees no compliance [S19710]; TikTok
   reads C2PA provenance data and labels AI content [S19712] (a 2024 post)
   [unverified]. Platforms update these often: tell the Social Media Manager
   which assets contain AI so they can apply the current label, and check
   `compliance` for the UAE position.
   AI-generated people carry extra disclosure risk for regulated
   clients (a clinic or adviser): a synthetic patient or doctor can
   mislead, so escalate to the Director first, who takes it to `compliance`.
9. UAE norms: AI images follow the same content standards as any
   advertising, including respect for religion and national emblems
   [S42]; no AI likeness of real people or rulers.
10. Submit with an AI log: prompts, tool, settings, edits, labels.

## Repair route for a flawed picture

A supplied or generated picture has a defect: extra fingers, garbled
letters, a warped object. Decide in this order; stop at the first
that works, and log it.
1. Crop it out. If the defect is at an edge, the crop is free.
2. Repair a small area: inpaint only the hand or the letters, with the
   rest masked, at the picture's native size. Check the fixed area at
   100 per cent for seams, matching grain and light.
3. Rebuild the part: composite a clean hand from a fresh generation
   (code draws none, 5bd), match colour and edge, blend.
4. Regenerate the whole picture from the saved prompt and seed with
   the fault named in the negative terms; keep the pose and light you
   chose.
5. Replace it: a different picture, if both tries fail.
Text in the picture is never repaired by the tool: remove it, or paint
it out, and set the real words as live text in the brand faces. Arabic
is never asked of the image tool.
A person shown as a real customer, doctor or staff stays out
whatever the repair. Run the fixed picture through the same checklist
as step 5; the log records which step solved it and the seed.

## Time for the compliant alternative

If AI people are refused, offer a consented client photo (a shoot is
held, 4so), or an illustration or typographic design. No stock or
free-library photograph is used (4sg).

## Decision points

- Generate vs retouch: if the base photo exists, retouch; a Nano
  Banana 3 edit for small extensions only.
- Photoreal people: avoid; where used for a concept, label and
  record; for a regulated sector refuse and ask the Creative Director.
- Version drift: if a model update changes your look, freeze on the
  prior outputs and record the model name and date.

## Quality gate

AI log complete; no text from the model left in; brand colours match;
the reader panel and `packages/image-score` check culture and
anatomy; labels listed.

## Output

`design-deliverable` with AI log and rights table.

## Failure modes

- Generated Arabic script with malformed letters: never use
  AI-generated Arabic text; set it as live text.
- A hero image that looks "AI generic": add real elements.
- Removing credentials or watermarks to hide AI origin.

## Effort

One concept image: one to three hours including selection.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- Background, texture or concept image: generate, with the log. Not a
  logo, a real person shown as a customer, or an evidence picture.
- The tool: Nano Banana 3, Flux 3.1 or Muse Image 2 through fal,
  chosen by kind of picture; read its terms first. Not a habit from
  the last job.
- Brand-consistent set: one reference image or style code and a
  pinned version. Not a fresh prompt each time.
- A flawed picture: the repair route (crop, inpaint, rebuild,
  regenerate, replace). Not a filter.
- A client in a regulated sector: no synthetic people without the
  Director and `compliance`. Near alternative: the client's own real
  photograph; we cannot yet order a shoot.

## Traps

- Terms: read the vendor's terms for the output's ownership.
- Confidential work generated in a public room.
- Text in the image left as generated; set live text instead.
