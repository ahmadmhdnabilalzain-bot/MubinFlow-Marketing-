# Higgsfield cookbook, part 3: audio, 3D and the tools

Verified: 2026-12-10, from repository files, not the live catalogue

Use when the asset is sound, a 3D object, or a job that Higgsfield wraps
in a tool of its own. Part of the [cookbook](higgsfield-cookbook.md).

## Audio

### Seed Audio 1.0 (`seed_audio`): the default sound model
- Use: sound effects, ambience, foley, music-like beds, voice-style
  takes, and a whole scene (several speakers, music and effects mixed in
  one pass) [S80][S83].
- Inputs: a prompt (required); optional references, either up to three
  audio clips (each up to 30 s and 10 MB) or one image, never both
  [S80][S83].
- Fields: format wav, mp3, pcm or ogg_opus (wav default; wav when the take
  goes to an edit); sample rate 8000 to 48000 Hz; speech, loudness and
  pitch rates; `voice_type` and `voice_id` travel together or not at all
  [S83].
- Recipe for a scene: a header line for the place, a speaker label with
  one emotion word, sound cues in square brackets where they fall, and
  music by mood, not genre ("a lonely muted trumpet under the rain").
  About four speakers is the reliable ceiling; test a 20-second piece
  before a long one; the cap is near two minutes [S83][unverified].
- A sung track: state one steady tempo and bar structure, a repeating
  chorus verbatim, and keep the prompt short enough; check the returned
  length against the request and stop after three tries [S81].
- Sound for a generated ad: use the video model's own audio switch, not a
  separate sound model [S80].

### Music and sound specialists
- `sonilo_music`: music from text; prompt and duration both required; no
  media [S80]. `mirelo_text_to_audio`: effects and ambience; prompt and
  duration required; no media [S80]. Use only when named or when Seed
  Audio is wrong for the job [S80].

### Speech
- Text to speech: `text2speech_v2` (five engines), `qwen_audio_tts`,
  `inworld_text_to_speech` [S80][S83]. Our voice route is ElevenLabs
  (`skills/elevenlabs`); use these only when a plan names them.
- Faceless-video work writes the voice as a list of lines, each with a
  voice id and its type, and keeps the pair unchanged [S81].
- Voice change swaps the speaker in a finished video and keeps timing and
  picture; it takes no prompt and is priced by length [S83]. A cloned voice
  is usable only when its status is complete and it is marked audio
  eligible [S83]. A real person's voice needs consent on file
  ([people and consent](../playbooks/people-and-consent.md)).

### Lip-sync rules (any model)
- Clips of three to eight seconds; medium close-up or closer; one
  speaking face; locked or slowly pushing camera; no head-motion words;
  no ambient or music words in the same prompt [S83].
- Reliable-sync budget in English: about 16 to 20 words in a 15-second
  clip, 5 to 10 words a line; Russian less; others untested [S83][judgment].
- Two speakers: generate each alone and join in the edit; a static image
  for the listener [S83]. See [talking head and
  lip-sync](../playbooks/talking-head-lip-sync.md).
- Failures: off sync when the audio is over eight seconds or head motion is
  named; model replaces uploaded audio when music words are in the
  prompt; robotic tone from flat cues, so say how the line is said;
  music too loud, so move it to the end and say "subtle" [S83].

## 3D (`multi_image_to_3d` and the family)

- Use: a real mesh (GLB) from product or object pictures. A picture that
  only looks like a 3D render is an image job, not this one [S80].
- The mesh holds only what the source picture shows: to add a prop, edit
  the picture first, then lift it [S83].
- Picks: one object in a busy frame, `sam_3_3d` (takes a prompt to say
  which object); one picture, `image_to_3d` or `meshy_v7_image_to_3d`;
  two to four views of one subject, `multi_image_to_3d` (more views, better
  geometry); text only, `meshy_v6_text_to_3d`; rig, remesh, retexture and
  body from a person's photo have their own ids [S83].
- Defaults that bite: `image_to_3d` and `multi_image_to_3d` give an
  untextured mesh unless `should_texture` is true; texture options need
  texture on; animation needs rigging, and an animation id is required
  and never guessed (the library has 678 actions; look one up) [S80][S83].
- Rigging suits humanoids; animals and objects rig poorly [S83].
- Price first; never resend after a timeout before the first outcome is
  known; media values are ids, not links (a link goes through the import
  call first) [S83].

## Marketing Studio (ads)

- Video model `marketing_studio_video`; modes by what the ad should feel
  like: `ugc` (default, phone-shot), `ugc_how_to`, `ugc_unboxing`,
  `product_review`, `product_showcase` (clean product), `tv_spot`
  (broadcast), `wild_card`, `ugc_virtual_try_on` and `virtual_try_on`
  (polished) [S80]. Do not mix modes in one campaign without intent.
- Hooks and settings (picked by id from live lists, never invented) work
  only in the five UGC-style modes (`ugc`, `ugc_how_to`, `ugc_unboxing`,
  `product_review`, `ugc_virtual_try_on`); they are weak without a
  product; and they cannot be combined with an ad reference [S80].
- Fields: ratio auto to 9:16 (default 16:9); resolution 480p, 720p
  (default) or 1080p on the video model; duration from 4 s (the vendor's
  skills do not state a ceiling; a community skill reports a 15-second
  cap, so check the live schema); audio off by default and, when on, a
  scored music bed [S80][S83].
- Avatar: one entry per generation, preset or custom; an empty list gets
  a random face each render; a second person goes in as a reference
  image [S83]. A custom avatar is a real person: consent on file.
- Product: from a page address (title, text and pictures are fetched;
  failure means a bad address or a blocked page) or made by hand with
  photos [S80]. Click-to-ad takes one page address.
- Test hooks before modes: four hooks in one mode before one hook in four
  modes [S80].
- Cannot do: long clips, talking objects, several speakers with held
  faces, several settings in one clip, split screens [S83].
- Price: ask for the estimate; some schema versions said no estimate for
  this model, so confirm with the transaction list afterwards [S83].
- DTC ad images: a format is mandatory and is chosen by name in the plan
  (no auto pick); resolution 1k, 2k or 4k; quality low, medium, high;
  batch 1 to 20; up to 14 media, one avatar, one product; the brand kit
  must be complete before use [S80].
- Ad references: a video or an earlier job turned into a reusable model
  for new ads; status queued, in progress, complete or failed; wait for
  complete before use [S80].
- Brand kits: fetched from a website address, 30 to 90 seconds, complete
  or failed; a failed kit is final, try another address or none [S80]. Our
  own brand sheet outranks a fetched kit.

## Product photoshoot (branded still sets)

- Ten modes: `product_shot`, `lifestyle_scene`,
  `closeup_product_with_person`, `moodboard_pin`, `hero_banner`,
  `social_carousel`, `ad_creative_pack`, `virtual_model_tryout`,
  `conceptual_product`, `restyle` [S81].
- Pick by intent, and the more specific mode wins ("a pin of my product
  on a counter" is a pin) [S81].
- The tool's backend writes the final prompt on GPT Image 2; calling the
  model directly skips that and gives a worse set [S81]. Give a short
  intent and the product photo; resolution 2k; count 1 to 10 gives distinct
  variants with a locked visual system for carousels and packs [S81].
- Ask at most four short questions: how many, mood, where used, colours
  [S81]. Without a product photo, quality drops: get one first
  ([product and place fidelity](../playbooks/product-and-place-fidelity.md)).

## Marketplace listing cards

- Scopes: `main` (one main image to the marketplace rules),
  `product-images` (main plus five), `aplus` (main plus seven modules),
  `full-set` (all) [S81].
- Custom assets: `main_image`, `infographic`, `multi_angle`, `detail_shot`,
  `lifestyle`, `whats_in_box`, and seven A+ modules (hero banner, pain
  points, features, ingredients, efficacy, how to use, endorsement) [S81].
- Runs on Nano Banana 2 after a private rules step; the rules are the
  vendor's, so check the marketplace's own image policy before delivery
  [S81][judgment]. A complete main image id lets later jobs reuse it.

## Soul ID: training a person

- Five to twenty clear face photos, eight to twelve best: front, three
  quarters, slight up and down, different light and expression, head and
  shoulders and full length; no group, sunglasses, hats, heavy filters or
  repeated pose; 1024 px or more [S80][S81].
- Variant `soul-2` for stills; `soul-cinematic` for film work; a paid plan
  is needed; training takes minutes to half an hour [S81].
- Failure: too few or too uniform photos. Fix: swap in better ones and
  retrain [S81].
- Only a person who has agreed, on file, is trained
  ([people and consent](../playbooks/people-and-consent.md)).
- Sheet laws for invented characters: build the face in close-up first,
  then looks; never run the untouched close-up through a model again; one
  sheet per state; build crowds from a "variety" sheet, not one face
  [S83].

## Faceless video (narrated films without a presenter)

- Modes: illustrated explainer (one idea per ten-second block, slow
  pacing), fast channel episode, picture story, a sung children's video
  (60 or 120 s only), talking characters, presenter overlay, edit of an
  earlier video [S81].
- Gates before money: resolve topic, length, ratio, language, style, voice
  and music; check the tools it needs; price each model; stop if a stage
  is missing [S81].
- A ten-second block holds about 20 to 23 spoken words (17 to 21 for
  children); write for speech; measure the real voice take against the
  script; a take slightly over the window is allowed only after one retry
  and is named; never speed speech up; stop after three tries [S81].
- Reuse the first checked clip's style; check the first clip before the
  rest; keep a ledger of accepted jobs so a break does not repeat spend
  [S81].
- Presenter overlays use only an authorised photo; a frozen opening or a
  failed matte blocks delivery [S81].

## Thumbnail, brand kit and web

- A thumbnail prompt is built in a fixed order: frame, scene, text policy
  (clean image by default), subjects, key elements, logo, place,
  composition, background, light, grade; identity lock text for each
  referenced face; a style reference is analysed, never passed as an
  image; at most 16 generations [S81].
- Brand identity: lock supplied official logos, colours and fonts first;
  build only missing slots; wait for the client's approval at each step
  [S81]. Our graphic-designer route owns this; see its pack.
- Scroll-scrub sites: see the motion-design pack's repository patterns
  file (`repo-patterns.md`) [S81].

## Analysis and graphs

- Virality Predictor (`brain_activity`): a finished clip in, a text score
  report with a link out, no prompt; use it to compare two cuts of one ad,
  not as audience data, and never say "this will go viral" [S80][S83].
- Canvas boards chain prompts, pictures and films as nodes (single image to
  clip, extend, multi-reference edit, storyboard, fan-out for long films);
  building is free, running models costs [S83].
- Vibe Motion makes motion graphics as code (crisp text, exact colours,
  editable); use it, not a video model, when text must stay exact [S83].

## Presenter and ad craft from an open-source studio

- A generated presenter is a wholly fictional adult; a real person appears
  only from their own footage or photos, with consent [S84].
- Write the whole monologue first, split at sentence ends into clips; the
  first line is the hook, spoken within three seconds; a generated person
  never claims to have used the product [S84].
- One key image of the presenter, reused on every clip, with a look line
  that names features, not adjectives; pass the real product picture
  with it; join clips with hard cuts and put a product close-up between
  talking shots [S84].
- Listen across joins: the voice can change between clips; if so, use one
  voice-over over shots where the mouth is not the focus [S84].
- Estimate the time of a spoken line before voicing: a read-only timing
  estimate per shot, shortening a line rather than speeding speech [S84].
- Label generated people where a platform asks; say so in the note
  [S84][unverified].

## Choosing

Pick the tool by the asset the brief needs:

- A voice, a music bed or effects: the audio tools; sync and
  loudness are in the sound method files.
- A product on a clean background: the product photoshoot tool; for a
  scene around a real product, composite instead.
- An ad with a presenter: Marketing Studio, with consent and likeness
  rules read first (`playbooks/people-and-consent.md`).
- A trained person or mascot: Soul ID, only with written consent on
  file.
- A narrated film with no face: faceless video.
- A listing card or thumbnail: those tools, live type for Arabic.
- Near alternative: a general model for all of these. Right for one
  look test; wrong when a tool-specific contract exists.

## Decision rule

If a tool trains on or reproduces a real person, stop until the
consent row is in the plan. If a tool is not on the live catalogue,
it does not go in a plan.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Limits and queue: concurrency is set per account and per model; a request
  over it is still accepted and waits as queued. The waiting queue is a
  multiple of concurrency and each output of a batch counts alone; when full,
  a new request is refused with 429 and Retry-After, and nothing is created or
  charged. A 503 with code admission_control_unavailable is retryable
  [S16400].
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
- Inputs: a presigned upload URL lasts one hour; allowed types are JPEG, PNG,
  WebP, GIF, WAV and MP4, and the type must match the one the URL was made
  for; never send the API key to the storage URL. The Authorization header
  carries the key id and secret; the old hf-api-key headers still work
  [S16404].
