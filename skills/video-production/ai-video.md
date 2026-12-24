# AI-generated video, voice and avatars
 Read when generating or cloning video, voice or presenters, or when a client
asks for AI content. The agent can generate drafts and final clips with approved
tools; the person pictured gives consent for likeness; rights are checked
against the client's records; the client releases (release level, LEDGER 4a).

Verified: 2026-12-06

## When AI helps and when it does not

Helps: concept visuals and animatics, B-roll of generic scenes,
backgrounds, product-in-scene mockups clearly labelled, translation
and dubbing of the client's own speech, Arabic and English voice-over
of an approved script, captions, clean-up (noise). We use no upscaler: 720p
footage in a 1080p
film is enlarged by a plain resize.

Does badly (check every output): hands, text and logos, Arabic
lettering, accurate product details, real places, real UAE dress and
cultural detail, consistent faces across shots, long continuous
shots, physical cause and effect, small crowds with identical
faces. Never generate a person in Emirati dress or as an Emirati, or an
Emirati-dialect voice for an ad; the client may supply their own Emirati
people. Failure is common enough that every output is checked; the
budget is two attempts per step at most, and the first request must
count ([media-generation](../media-generation/SKILL.md), its
`attempt-budget.md`). [judgment]

## Workflow

1. **Decide the use.** Is a real person or the real product needed?
   If yes, use the client's own photograph or footage (we sell no
   shoots); AI cannot show the true product, treatment or
   result (see [compliance](../compliance/SKILL.md)).
2. **Write the prompt** as subject, action, setting, camera, light,
   style and duration, with clean space asked for in positive words
   (a plain, unmarked surface): the video models take no negative
   field. Done when the prompt names each.
3. **Send one request per step**, written to the pre-flight and the
   request sheet of [media-generation](../media-generation/SKILL.md);
   at most two attempts, and the second only after its
   `second-attempt.md` rule. Log tool, model, date, prompt and seed.
   Done when the log is saved.
4. **Quality check** frame by frame at full size: faces, hands, text,
   products, continuity, impossible physics, cultural errors, clothing
   and gender norms. Reject anything that would embarrass the client.
5. **Rights check**: tool terms allow commercial use; no real person's
   face or voice used without written consent; no brand marks of
   others; the output is not a copy of existing work.
6. **Disclose** as required (below).
7. **Sign-off, then prepare for release**: the creative director signs it off;
the client releases (release level, LEDGER 4a).

## Disclosure and labels

- **YouTube** requires creators to disclose content that is
  realistic and made or meaningfully altered with AI, such as
  generated footage of a real place or people saying things they did
  not say; beauty filters, colour, caption creation, script help and
  cloning one's own voice for dubs do not need it. AI-generated music
  does [S2]. The setting is "AI use" in YouTube Studio [S2].
- **Meta** adds "AI info" labels when it detects industry signals or
  when people disclose AI use [S10]. From 2 December 2026, unlabelled
  realistic AI content, and in some cases profiles that post it,
  becomes ineligible for recommendations, and creators are notified
  when reach is limited [S10]. Instagram's publishing API has an
  `is_ai_generated` flag to self-disclose [S8].
- **TikTok** requires labels on AI-generated content that shows
  realistic scenes or people, offers a labelling tool, auto-labels
  content made with its own AI effects, and reads Content Credentials
  (C2PA) from other tools [S19]. The page does not say what TikTok does with
  realistic AI
  content that is not labelled. TikTok also does not allow AI
  content with the likeness of people under 18, or of adult private
  figures without permission [S19].
- **Watermarks**: some tools embed invisible watermarks; Google
  SynthID, for example, marks AI-generated images, video, audio and
  text and is meant to survive cropping, filters and compression
  [S20]. Do not remove watermarks or metadata.
- House rule: label any realistic AI video, voice or person on every
  platform in the caption and with the platform tool. State "made with
  AI" in a plain line when a viewer could mistake it for real. [judgment]
- The UAE media regulator's content standards also apply to AI content;
  see [compliance](../compliance/SKILL.md).

AI-label law, and whether the UAE requires a label on an advert, is
in the compliance pack, file `ai-generated-content.md` in
[compliance](../compliance/SKILL.md); the lines above are platform
policy only.

## Voice and avatars

- Clone a voice only with a signed consent from the speaker covering
  scope, languages, length and ads. ElevenLabs lets people report
  voices used without consent and enforces its prohibited-use
  policy [S22].
- Regulated sectors: for clinics, tax, finance and similar clients, do not
  generate doctors, advisers, treatment results or before-and-after images.
  Follow the order in SKILL.md: creative director sign-off, client approval,
  regulator approval where the compliance pack says so, then the client releases
  (LEDGER 4a); escalate to the creative director and the account manager (see
  [compliance](../compliance/SKILL.md)).
- Avatar tools are not used: film is made only on Muse Video 2 or Happy
  Wan. A generated presenter is labelled as AI; never present an AI avatar as
  a doctor, adviser or customer. Healthcare and tax clients: no
  AI person gives advice or a testimonial. [judgment]
- Arabic voices: test number reading with the Scribe transcript (the
  gulf-reader's attested-usage check
  (`../gulf-reader/frameworks/attested-usage.md`)); no model rates the
  accent (Gemini never touches Arabic), so write "accent not verified"
  and use Modern Standard before the video is made public.

## Rights

- Output ownership and commercial use come from the tool's terms;
  save the terms version with the log. Free tiers often bar
  commercial use. [judgment]
- Training data and similarity: do not prompt with an artist's or a
  brand's name; do not use another creator's face.
- UAE law: do not generate a real person's likeness without consent;
  privacy rules apply to images (see
  [permits-and-consent.md](permits-and-consent.md)).

## Failure modes

- Unlabelled realistic AI: limited reach on Meta [S10] and removal
  risk elsewhere.
- Product shown in AI that does not match the real item: complaints and
  returns.
- Voice that sounds like a famous person: remove.
- Looping, warped Arabic text in a frame: remove or cover with real
  text added in the edit.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Deepened 2026-12-14.

- A generic scene, a background or an animatic: generate, check frame
  by frame; not film for a shot nobody will scrutinise.
- The real product, a real person, a treatment, a result: use the
  client's own photograph or footage; never generate it (the workflow step 1).
- An Arabic or English voice-over of an approved script: generate with
  an approved voice; not a real person's voice without consent.
- Text, logos, hands, Arabic lettering: add them in the edit, not in
  the generated picture.
- Near alternative: client footage, or motion graphics, when the prompt
  budget is gone; no stock or library footage.
