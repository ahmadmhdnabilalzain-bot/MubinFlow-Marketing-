# The shots a top-five film is built from: food, beauty, fashion

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

All wording and thresholds here are craft practice [judgment]; no page
states them. No brand's work is copied: the shots are studied for
craft, and each request is written fresh from the client's pictures.
Every shot starts from the route in route-decision.md and the product
rules in product-fidelity.md. Words come from the renderer.

How to read each shot: Ask (the request, in the model's guide order,
with lens, depth, light, movement, speed and grain); Goes wrong; Judge
(the input that shows it). Camera and light words are in
still-requests.md and `video-production` (camera-movement and light).
Common to every shot: one subject action, one camera move, slow,
three to five seconds.

## Food and drink (a cup of coffee, a dessert, a bottled drink)

1. Macro of the product in use. Ask: extreme close-up, 100 mm macro
   look, very shallow depth of field, side light from the left with a
   soft edge, steam rising slowly, fixed camera, fine film grain.
   Goes wrong: steam turns to smoke or blobs; the cup rim warps.
   Judge: frames across the length, difference scores for flicker;
   steam smoothness: viewer or reader panel.
2. The pour or the reveal. Ask: medium close-up, a slow pour into a
   cup, the stream thin and continuous, backlight giving a rim of
   light on the liquid, camera locked, 120-fps feel slowed.
   Goes wrong: liquid breaks, splashes with no source, level jumps.
   It is the weakest family shot (choosing-models.md): prefer a held
   photograph with steam, or a cut from the pour to the cup.
   Judge: viewer or reader panel for physics; samples for level continuity.
3. Hands and people. Ask: a hand placing the cup on a table, side
   view, the hand relaxed and still before and after. Goes wrong:
   fingers fuse or multiply. Check finger count and
   contact; hide the hands only after failed takes.
   Judge: finger count in samples; hero shots: viewer or reader panel.
4. The place. Ask: wide shot of a counter at morning light, eye level,
   locked camera, shallow depth with warm practical lights soft in
   the background. Goes wrong: invented signage, melting edges.
   Judge: frames for text and geometry; a real place needs the real
   photograph (route-decision.md).
5. Texture detail. Ask: macro of crema, flaky crust or condensation
   on glass, top-down, soft overcast light, almost no movement.
   Goes wrong: repeated patterns, plastic sheen. Judge: samples.
6. The pack shot. The client's photograph, composited or held still
   while light or steam moves (product-fidelity.md). Judge: label and
   shape in every frame.

## Beauty (skincare, fragrance, cosmetics)

1. Macro of the product in use. Ask: close-up of a cream swatch or a
   drop, top-down, large soft source above, bright and clean, slow
   spread, 100 mm macro, no grain beyond a trace.
   Goes wrong: texture looks like plastic; the swatch changes colour.
   Judge: colour family against the reference; viewer for texture.
2. The pour or the reveal. Ask: the cap lifting, or a drop forming
   and falling once, backlit, locked camera, very slow.
   Goes wrong: the bottle shape morphs, the cap fuses.
   Judge: shape in every sample (product gate).
3. Hands and people. Ask: a hand touching the product, only wrist and
   fingers in frame, still. A face is a likeness and a model weakness:
   backs, profiles, partial crops, invented people only.
   Goes wrong: skin looks waxy; eyes drift across frames.
   Judge: viewer for faces; the reader panel for the cultural fit of
   styling.
4. The place. Ask: a clean bathroom shelf or vanity, soft window light,
   shallow depth, nothing readable. Goes wrong: invented labels on
   other bottles. Say "plain, unlabelled containers".
5. Texture detail. Ask: macro of a gel, a powder or a fabric swatch,
   raking light to show relief. Goes wrong: smears.
6. The pack shot: real photograph, composited, with a light sweep
   across the pack added by the renderer or a plate.

## Fashion (garments, accessories)

1. The garment in use. Ask: medium shot, fabric moving in a light
   breeze, backlit, slow motion feel, 50 mm, a plain studio wall.
   Goes wrong: the pattern shifts, seams and buttons morph.
   Judge: pattern and colour against the reference; stability across
   the length (scoring-sheet.md, line 9).
2. The reveal. Ask: a locked frame, a garment or accessory enters the
   frame from the right, one move. Goes wrong: extra items appear.
3. Hands and people. Ask: from the shoulders down, a walking step,
   side view. Goes wrong: feet and hands (choosing-models.md).
   Faces: invented people only; weakness as above. Cultural fit of dress for a
   UAE audience is the reader panel's check.
4. The place. Ask: a plain street or showroom, golden-hour side light,
   shallow depth. Real places use real photographs.
5. Texture detail. Ask: macro of weave, stitching or leather grain,
   raking light, almost still. Goes wrong: invented weave patterns.
6. The pack shot: the client's flat-lay or ghost-mannequin photograph,
   composited, or a slow zoom from the renderer.

## Sound for all three: sound-finish.md.

## Choosing

- A printed pack or label: plate and composite; the shot library's macro
  and pour shots apply to the scene around it only.
- Food with steam, pour or splash: generate the movement, composite the
  real product; the steam is the part a model does well.
- Beauty with a texture claim: the client's own photograph of the texture;
  a generated texture is a claim the product may not meet.
- Fashion on a body: a likeness and a fit claim; the client's own
  shoot, not a generated model.
- When two shots tell the same idea: the one with fewer moving parts.
