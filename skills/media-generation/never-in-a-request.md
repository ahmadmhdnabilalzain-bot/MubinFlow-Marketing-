# What never goes in a request

Read before writing any request. Each rule has its reason and its
replacement; rules owned by another file are one line with a pointer.

## 1. Text, logos and lettering

Never ask a model for words, a logo, a price, a phone number, a web
address or Arabic lettering. Models misspell and distort them, Arabic
worst: joined letters break and dots move. [judgment]

- The template renderer lays words, logos, prices and lettering on
  afterwards from the client's real files.
- Leave clean space, in positive terms: "keep the upper third plain
  and empty".
- Exclusion wording is the model family's own, never a general rule:
  Seedance's guide gives "keep it subtitle-free", "do not generate a
  logo", "do not generate a watermark" for use in the prompt [S23].
  Soul 2, Marketing Studio Image, Kling 3.0 and Kling O3 have no
  exclusion field in their schemas [S21][S22][S19][S20]: state the
  wanted scene positively, because naming an unwanted object in the
  request itself invites it. [judgment]
- Speech inside a video prompt: Google advises a colon after the
  speaker's action, not quotation marks, so words are not rendered
  as text [S25]. That model cannot be called by the operator; the
  advice is borrowed craft [judgment]. Do not ask for in-clip speech
  for anything the client must say word for word: use generated
  voice (voice.md).
- Packaging: attach the client's photo, or composite the real cut-out
  (still-requests.md); never describe a label in words.
- Signs and screens: describe the wall or surface plainly and do not
  mention signs or screens; naming them invites them. [judgment]

## 2. Real people

Never name, describe by resemblance, attach or clone a real person's
face or voice without consent on file. Rules, consent forms and
minors: `video-production/permits-and-consent.md` and `ai-video.md`,
and [compliance](../compliance/SKILL.md). The providers say the same:
ElevenLabs bars cloning or impersonating a living individual without
explicit and informed consent [S8]; Higgsfield makes you warrant
consents for any face or voice you submit [S29]. No consent in the
assets held: the request is not written.

## 3. Trade marks and others' works

No brand, product, artist, photographer, film or character names; no
competitor packaging; no other brand's advert as a reference. Ask for
the look in plain visual terms. For music describe genre, tempo,
instruments and era, never "in the style of" (sound-and-music.md).
[judgment]

## 4. Claims

A generated picture or clip proves nothing. Never use one to show a
result, a before and after, a treatment, a rating, a certification
or a regulator's approval; never generate a place or property as if
it were the client's, or a product that differs from the real one.
Claim rules are the compliance pack's; a brief whose claim the
client's own photos cannot show goes to the creative director.

## 5. What the provider refuses

- Higgsfield ends a call as `nsfw` when moderation rejects the input
  or the result, and rules vary by model [S12]. Circumventing
  filters breaks its terms [S29].
- ElevenLabs bars deceptive advertising and false endorsement [S8].
- On an edge topic, stop and ask your manager; never probe the
  filter with variants. Probing spends attempts.

## 6. Provenance

Never ask for the removal of watermarks, content credentials or
provenance marks, and never strip them. Where the provider offers a
signing option (music: `sign_with_c2pa`, mp3 [S38]), the host's
policy says whether it is on. Disclosure labels belong to the
release step (video-production and compliance packs).

## Failure modes

- Smuggling text in as "a sign that says ...".
- A "similar to" a named person.
- A team photo used as a style reference: faces are submitted.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- A brief wants words in the picture: the renderer lays them from the
  client's files; the request asks only for clean space, stated positively.
- A model family with an exclusion line in its guide (Seedance): use that
  wording; a family with no exclusion field: describe the wanted scene and
  nothing unwanted, because naming an unwanted object invites it.
- A real person's likeness or voice requested: stop for consent on file; no
  rewording or "inspired by" route makes it acceptable.
- A rule that blocks a good idea: change the idea's carrier (a label becomes
  a template overlay), not the rule; the rules exist for failure modes
  already seen.
