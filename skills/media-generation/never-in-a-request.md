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
- Exclusion wording goes inside the prompt, never in a field the
  host's list does not show: "keep it subtitle-free", "do not
  generate a logo", "do not generate a watermark". State the wanted
  scene positively, because naming an unwanted object in the request
  itself invites it. [judgment]
- Speech inside a video prompt: Google advises a colon after the
  speaker's action, not quotation marks, so words are not rendered
  as text [S25]. That model cannot be called by the operator; the
  advice is borrowed craft [judgment]. Anything the client must say
  word for word is the recorded voice (voice.md): given to the film
  model for speech in the shot, or laid off screen.
- Packaging: attach the client's photo, or composite the real cut-out
  (still-requests.md); never describe a label in words.
- Signs and screens: describe the wall or surface plainly and do not
  mention signs or screens; naming them invites them. [judgment]

## 2. Real people

Never clone a real voice; never name, describe by resemblance or attach a
  real person's face or voice without consent on file. Rules, consent forms and
minors: `video-production/permits-and-consent.md` and `ai-video.md`,
and [compliance](../compliance/SKILL.md). The providers say the same:
ElevenLabs bars cloning or impersonating a living individual without
explicit and informed consent [S8]; every generation provider
asks you to warrant consent for any face or voice you submit. No consent in the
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

- A provider ends a call as `nsfw` when moderation rejects the input
  or the result, and rules vary by model. Circumventing filters
  breaks its terms.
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
- A model with an exclusion field in the host's list: use it; with none:
  describe the wanted scene positively and add only the short exclusion
  wording above, because naming an unwanted object invites it.
- A real person's likeness or voice requested: stop for consent on file; no
  rewording or "inspired by" route makes it acceptable.
- A rule that blocks a good idea: change the idea's carrier (a label becomes
  a template overlay), not the rule; the rules exist for failure modes
  already seen.
