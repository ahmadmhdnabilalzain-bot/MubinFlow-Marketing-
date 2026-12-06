# What never goes in a request

Read before writing any request. Each rule has its reason and its
replacement.

## 1. Text, logos and lettering

Never ask a model to draw words, a logo, a price, a phone number, a
web address or Arabic lettering. Models misspell and distort them,
Arabic worst: joined letters break, direction flips, dots move.
[judgment]

- Words, logos, prices and lettering are laid on afterwards by the
  template renderer from the client's real files.
- Leave clean space for them in the request, in positive terms: "keep
  the upper third plain and empty", "an empty right third".
- Exclusions: add "no text, no letters, no logo, no watermark,
  no subtitles". The Seedance guide gives "subtitle-free", "do not
  generate a logo" and "do not generate a watermark" as constraint
  wording [S23]. Veo's guide prefers a noun list of what to omit
  [S24].
- Do not put quotation marks in a video prompt around spoken
  lines: Google advises a colon so the model does not render the
  words as text [S25].
- Product packaging: attach the client's photo. Never describe the
  label in words and expect it back.
- Signs and screens inside a scene: ask for blank or out-of-focus
  ones, or none.

## 2. Real people without consent on file

- Never name a real person, never describe one by resemblance, never
  attach their picture, voice or recording without written consent
  on file that covers this medium, use and period. Consent and likeness
  rules sit in `video-production/permits-and-consent.md` and
  `ai-video.md` and in [compliance](../compliance/SKILL.md).
- The providers' own terms say the same. ElevenLabs bars cloning,
  synthesising or impersonating the voice, identity or likeness of
  any living individual without explicit and informed consent [S8].
  Higgsfield makes you warrant that you hold all consents and
  releases for any face or voice you submit [S29].
- Staff, founder, customer, influencer, a relative of the owner: all
  real people. If consent is not in the assets held, the request is
  not written.
- Minors: never generate or clone a child's likeness or voice.
- Doctors, advisers, regulated professionals, customers giving
  testimonials: never generated. The video-production pack sets
  this rule for regulated sectors.

## 3. Trade marks and works of others

- No brand names, product names, characters, artists' or
  photographers' names, film or game titles in a request. Ask for
  the look in plain visual terms instead of the name. [judgment]
- No competitor logos or packaging in a scene.
- No reference that is another brand's advert.
- Music: never ask for "in the style of" a named artist or song.
  Describe genre, tempo, instruments and era (sound-and-music.md).

## 4. Claims

- A generated picture or clip cannot prove anything. Never use one
  to show a result, a before and after, a treatment, a cure, an
  earning, a rating, a certification or a regulator's approval.
- Never generate a place or a property as if it were the client's.
- Never generate a product that differs from the real one in size,
  colour, material or function.
- If the brief's claim cannot be shown by the client's own photos,
  stop and send it to the creative director.
- No claim of compliance, certification or regulator acceptance
  appears in a request or in the piece.

## 5. Things the provider will refuse

- Higgsfield ends a call as `nsfw` when its moderation rejects the
  input or the result, and the rules may vary by model [S12].
  Circumventing filters breaks its terms [S29].
- ElevenLabs bars deceptive advertising and false endorsement among
  other uses [S8].
- Ask the engine or the operator if a topic is on the edge; do not
  probe the filter with variants. Probing spends attempts.

## 6. Provenance

- Do not ask for removal of watermarks, content credentials or
  provenance marks, and do not strip them from outputs. Music
  from ElevenLabs can be signed with C2PA through an API option;
  leave it on when the product offers it. [unverified]
- Disclosure labels are set by the release step, per the
  video-production pack and the compliance pack.

## Failure modes

- Smuggling text in as "a sign that says ...".
- A "similar to" a named person.
- Attaching a team photo as a style reference: faces are
  submitted.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
