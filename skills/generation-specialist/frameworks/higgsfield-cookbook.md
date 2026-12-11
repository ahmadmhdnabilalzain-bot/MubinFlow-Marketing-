# Higgsfield cookbook, part 1: surfaces, routing and pictures

Verified: 2026-12-10, from repository files, not the live catalogue

Use when you plan any asset on Higgsfield and want one entry per model or
tool: when to use it, what it takes, the prompt recipe, its limits, how it
fails and the fix. Parts: this one (surfaces, routing, pictures);
[part 2](higgsfield-cookbook-2.md) film and motion models;
[part 3](higgsfield-cookbook-3.md) audio, 3D and the tools;
[part 4](higgsfield-cookbook-4.md) faults, retries, cost and checks.

The independent benchmark and the call pages live in
`frameworks/higgsfield/` and `docs/benchmarks/higgsfield*`; read them for
what we measured. This cookbook is what the vendor's own skills and four
community repositories say, in our words, and it is a ranking, not yet our
own test.

## How to read it

1. Authority order when two sources disagree: the host's live model page
   and its `purpose` line, then [model facts](model-facts.md), then this
   cookbook [S42][judgment]. The skills repository dates from 2026-11-05
   and the prompt-skill snapshot from 2026-09-26 (that repository was
   archived in November 2026), so a row can be a version behind
   [S80][S83].
2. Ids below are the CLI ids the vendor's skills use. Inspect the live
   schema of a model before a plan names a field: a model that looks
   simpler is never a reason to pick a weaker one [S80].
3. An asset's plan row still follows the
   [generation plan](../templates/generation-plan.md): model with reason,
   references with roles, settings, `after`, estimate, accept rows.
4. Never put words, a logo or Arabic lettering in a prompt (house rule;
   [Arabic text test](../playbooks/arabic-text-model-test.md)).

## The surfaces

- **Command line.** Create, wait, list and get jobs; media flags take a
  local path or an id, and a finished job's id can be a reference for the
  next job. Waiting is one flag; the default wait is 10 minutes and can be
  raised to 20 or 30 [S80].
- **Connector (MCP).** The same catalogue for chat clients, with its own
  tools for uploads, cost, jobs and the workflows [S83].
- **REST API.** Base address `api.higgsfield.ai`; the key goes in an
  `Authorization: Key <id>:<secret>` header; a request has a status and
  cancel address under `/requests/<id>`; a request that has started
  cannot be cancelled [S82][S86]. This is the route our adapter uses.
- **Agent API.** A session that takes a plain message, asks questions
  back, and returns text and asset links; it needs separate access and
  credits, answers 403 without access, 402 without credits and 409 while a
  turn runs [S82]. Treat as a convenience, not a plan: a plan names
  models, not an agent's choices.
- **Ids that differ.** The id `nano_banana_2` is Nano Banana Pro; Nano
  Banana 2 is `nano_banana_flash` [S80]. A wrong id returns "unknown
  model": run the full model list, do not guess [S80].

## Routing by intent (the vendor's own picking order)

Explicit model named by the client wins, then a specialised tool, then:

1. Branded product visual (pin, banner, ad pack, try-on): the product
   photoshoot tool, not a hand-written prompt [S81].
2. Ad image with a presenter and a product: Marketing Studio Image.
3. A trained person: Soul 2.0 for stills, Soul Cinema for cinematic.
4. A new person for UGC or fashion: Soul 2.0.
5. Cinematic still: Soul Cinema.
6. Character sheet, face from photos, face edit: Seedream 5.0 Pro.
7. Place with nobody in it: Soul Location.
8. Logo, icon, flat illustration, fixed palette: Recraft V4.1.
9. Cartoon or illustrated character: Nano Banana 2.
10. Anything else, anything with type: GPT Image 2.6 [S80].
Video: ads go to Marketing Studio; everything else to Seedance 2.5;
native 4K asks for Seedance 2.0 (the repository's rule, dated before the
app gained 4K on 2026-11-11; read model facts) [S80][S42].

## Pictures: one entry per model

### GPT Image 2.6 (`gpt_image_2_6`, Sunburst)
- Use: the default still; type-led graphics, UI, banners, edits [S80].
- Inputs: up to 16 references (`image_references`); formats png, jpeg,
  webp, gif, svg through `output_format` [S80].
- Recipe: say the format before the first job; a GIF or SVG named only in
  the prompt still returns a PNG. GIF takes size, frame count and frame
  time (defaults 288 px, 9 frames, 200 ms). SVG takes no reference at
  all: report that, do not drop a reference silently [S80].
- The host also lists a smaller Flare id. It is not a route here:
  never chosen or offered; client work uses Sunburst [S80].
- Fails: wrong format; text placement drifts. Fix: set the format, and
  keep our rule of no words on a picture.

### Nano Banana 2 (`nano_banana_flash`), Lite, Pro
- Use: cartoon or illustrated characters, heavily textured photos, fast
  edits; Lite for cheap reference edits (up to 14 references; `auto`
  ratio needs one reference); Pro only when named [S80].
- Edit habit from a production: one-line corrections ("change the logo to
  the one in image two") hold the input better than re-prompting a whole
  sheet [S83].
- Masked inpaint is a Nano Banana 2 and Lite feature (mask plus
  `is_inpaint`) [S83][unverified].

### Soul 2.0 (`text2image_soul_v2`) and Soul Cinema (`soul_cinematic`)
- Use: new photoreal people (UGC, editorial, fashion); Soul Cinema for
  film-grade stills and the keyframe before a film [S80][S83].
- Inputs: a trained Soul as `--soul-id`; curated style ids for Soul 2.0,
  never together with an image reference; quality 1.5k or 2k [S80].
- Soul Cinema Studio is a different id with its own params; Soul Cast is
  16:9 text-only and used only when named [S80].
- Recipe: split every prompt into an identity block (static looks only)
  and a motion block (time and camera only); do not re-describe the face
  when a Soul or reference carries it [S83].
- Fails: plastic face in wides. Fix: crop the face from a closer panel and
  replace it in post [S83].

### Soul Location (`soul_location`)
- Use: places with nobody in frame; prompt only, nine ratios from 1:1 to
  21:9 and 9:21, size fixed by ratio [S80].
- Locations: pick on light, batch wide and select, because bad light in
  the still is the main cause of a poor film [S83].

### Seedream 5.0 Pro (`seedream_v5_pro`)
- Use: character sheets, one-shot faces from photos, faces in complex
  edits; up to 10 references, 1k, 1.5k or 2k [S80].
- Creatures and fantasy sheets: reported best on Seedream 5.0; human
  sheets with face match best on Nano Banana 2 [S83].

### Z Image, Flux 2, Flux Kontext Max, Kling O1, Grok, Cinema Image
- Z Image: fastest, prompt only, for LoRA looks [S80].
- Flux 2 (pro, flex, max): tight prompt adherence; Flux Kontext Max:
  edits and style transfer; Grok Imagine: bold stylised looks [S80].
- Cinema Studio Image 2.5: stills to 4K with a film look [S80].
- Use only when the client or the brief names it; never as a draft.

### Recraft V4.1 (`recraft_v4_1`)
- Use: logos, icons, flat marks, controlled palettes; prompt only;
  `model_type` vector for vector-like output [S80]. A logo from the
  client is composited, never generated ([composite or
  generate](../playbooks/composite-or-generate.md)).

### GPT Image 2.5 (`gpt_image_2_5`)
- Use: transparent background (`background: transparent`, confirm the
  file carries alpha), quality above high, extra ratios [S83][S80].

## Prompt recipes that hold across picture models

- Subject, setting, style, then camera and light; under about 200 tokens;
  models distort on very long prompts [S80].
- A reference edit says what changes, not what is already there [S80].
- Positive phrasing: "tack sharp", not "no blur" [S80].
- Refused prompts (`nsfw`, `ip_detected`): remove public figures,
  trademarks and characters; do not resend unchanged
  ([after a refusal](../playbooks/after-a-refusal.md)) [S80][S83].
- Series: the default model throughout; no cheaper tier (4db) [S80].
- A sheet is read as a request: whatever is drawn on it will be drawn in
  the shot. Keep only the default state on the base sheet; make a
  separate sheet per state, and give a mechanism its own close-up [S83].
- Reference sheets: plain grey ground, two close-ups for a creature, one
  face large and readable [S83].
