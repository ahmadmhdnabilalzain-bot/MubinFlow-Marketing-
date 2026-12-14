# Playbook: AI image generation and retouching

Verified: 2026-12-14 (platform label pages re-read today; see the
[vendor reads](../library/d78/vendor-reads.md)).

## Trigger

A brief needs imagery that cannot be shot or bought: backgrounds,
textures, concept visuals, extensions, object removal or variations.
For a new social-media client you write the final prompts before the
quote ([before the quote](image-prompts-before-the-quote.md)); nothing
is generated until the client accepts.

## Inputs

`creative-direction` (look and mood), `brand-guidelines`, style references,
licence rules from the client, platform labelling rules.

## Steps

1. Decide if AI is right. Do not use AI for: the logo or core brand
   asset (copyrightability is uncertain [S37]); photoreal people
   shown as real customers, doctors or staff; evidence images
   (results, before and after); news-like scenes. Done when the use is
   recorded as background, texture, concept or edit.
2. Choose the tool by terms and need: commercial terms and indemnity
   (licensing framework), reference-image support, output size,
   transparency, seed control (see tools). For Higgsfield picture models
   (Soul, Recraft, Ideogram and others), load the higgsfield pack:
   `../higgsfield/SKILL.md`.
3. Write the prompt as a spec: subject, setting, composition and crop
   (leave a quiet area for text), lens and light, palette in colour
   words and hex hints, style anchors; negative terms if supported.
4. Keep consistency: reuse the same prompt skeleton, reference images
   and, where supported, seeds or custom models [S51]. Gemini
   accepts up to 14 reference images [S59]; OpenAI's image API accepts
   reference images in edits and has no seed parameter on its docs page
   [S58]. Save every prompt, settings and output ID.
5. Generate 8 to 16 candidates; reject on a checklist: hands, text in
   the image, brand marks, distorted objects, culturally wrong details
   (dress, architecture, script), plastic skin.
6. Retouch generated output as you would a photo (photo framework):
   fix artefacts, set the colour to the palette, add real text as live
   text, never rely on generated text.
7. Rights: record the tool, plan, date, prompt, and the vendor's
   commercial terms. Keep Content Credentials (the C2PA provenance
   standard [S30]) intact: Firefly applies them when 100% of pixels are
   generated [S19713], and Adobe's guidelines forbid removing,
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
3. Rebuild the part: paint or composite a clean hand from a licensed
   source or a fresh generation, match colour and edge, blend.
4. Regenerate the whole picture from the saved prompt and seed with
   the fault named in the negative terms; keep the pose and light you
   chose.
5. Replace it: a different picture, if three tries fail.
Text in the picture is never repaired by the tool: remove it, or paint
it out, and set the real words as live text in the brand faces. Arabic
is never asked of the image tool.
A person shown as a real customer, doctor or staff stays out
whatever the repair. Run the fixed picture through the same checklist
as step 5; the log records which step solved it and the seed.

## Time for the compliant alternative

If AI people are refused, offer a licensed stock photo with a model
release (half a day), a consented client photo or a studio shoot
(three to five days with `video-production`), or an illustration or
typographic design (one to two days) [judgment].

## Decision points

- Generate vs retouch: if the base photo exists, retouch; generative
  fill for small extensions only.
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
- A named tool: read its own page for parameters and terms first (see
  [Midjourney](../library/d39/midjourney-depth.md) for one example).
  Not a habit from the last job.
- Brand-consistent set: one reference image or style code and a
  pinned version. Not a fresh prompt each time.
- A flawed picture: the repair route (crop, inpaint, rebuild,
  regenerate, replace). Not a filter.
- A client in a regulated sector: no synthetic people without the
  Director and `compliance`. Near alternative: a real photograph;
  it costs a shoot.

## Traps

- Plan terms: a company over a revenue line may need a higher plan
  to own the output (see the Midjourney file).
- Confidential work generated in a public room.
- Text in the image left as generated; set live text instead.
