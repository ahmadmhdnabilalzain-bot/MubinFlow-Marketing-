# Snapchat Lenses: design and Lens Studio limits

Verified: 2026-12-14

Extends [the Snapchat playbook](../../playbooks/platform-snapchat.md).

## When to use, and when not

**Advice only: not a service we sell.** A Lens build is not in any package.

Use a Lens when the idea is something the camera does that a video
cannot: try on, transform, play, place. A UAE fit: a café's seasonal
filter, an optician's frame try-on, a property launch's walk-through.
Do not commission a Lens for a message that is a claim; a Lens that
says "we are the best" gets no play. A Lens is a build: it needs a
Lens Studio maker and the sponsored route for paid reach, which the
managing-director agent approves as spend.

## The hard limits (Lens Studio, for the Snapchat app)

Read again on 2026-12-14 from Snap's Lens Studio submission
guidelines (the docs moved to a new menu; the figures are unchanged).
[S20300]

- Frame rate: 27 FPS or more on iPhone 6 and up; 15 FPS or more on
  Galaxy S6 and up.
- Memory: at most 150 MB RAM in Snapchat.
- Size: the zipped export at most 8 MB; machine-learning models are
  counted apart, to 10 MB.
- Textures: none above 2048 x 2048. Meshes: none above 100,000
  triangles, 60,000 for skinned meshes.
- Refused: growth-hack text such as "Follow for more" or "Share with
  10 friends", and QR codes. Music needs the maker's own performance
  rights and royalties. Names or marks that suggest Snap's backing
  are refused.
- Specs glasses are a different target: the earlier reading was
  45 FPS, 25 MB, no experimental APIs [S5302]; the 2026-12-14 page
  no longer lists them [unverified]. Do not brief them for a UAE
  client without the managing-director agent's sign-off.
- ChatGPT-integrated Lenses may not hold open questions or
  back-and-forth chat, call another remote API, or ask for answers on
  sensitive topics. [S20300]
- Regulated products (tobacco, alcohol, gambling, pharmaceuticals,
  weapons) are refused as ordinary Lenses; some may run as Sponsored
  Lenses that meet Snap's ad policy. [S20300]

## Design rules: rule, start, depart, trap

1. **Rule.** One action in the first second: a face opens, a hand
   waves, a tap. The Lens explains itself without a word of text.
2. **Start.** One effect, one trigger, one end state worth a screen
   recording; test on a mid-range Android before an iPhone.
3. **Depart when** the idea is a game: allow a score and a replay,
   and cut the asset budget twice as hard.
4. **Trap.** An effect that looks fine on the maker's phone and
   drops below 15 FPS on a three-year-old Android: UAE audiences use
   both, so the test device list is in the brief.
- **Brand mark**: small, in the end state, never over a face.
- **Arabic**: any text is a texture; set it as right-to-left art, not
  typed on the fly, and proof it with the Arabic editor.
- **Faces and dress**: no effect that mocks dress, hair or tattoos of
  a culture, religion or nationality; the guidelines refuse it, and
  ask that a Lens work for every skin tone, face and body shape and
  language. [S5302] [S20300]

## Lens Studio method (what the maker does)

1. Start from a template for the effect type (face, world, tracking).
2. Keep a budget table: textures, meshes, ML, script, in MB.
3. Export, read the size, cut until 8 MB holds with room to spare.
4. Test on two devices; submit; review time is not promised, so do
   not set a launch date inside a review window.
Not run here: Lens Studio is a desktop app and a Snap
account is needed. Free to download; no purchase is needed.

## Choosing

- **Face Lens** fits beauty, eyewear, food-event fun; not a
  property, because it has no face to change.
- **World Lens** fits place-based launches; not a product that
  needs a close look, because tracking drifts.
- **Game Lens** fits an audience that shares scores; not a short
  campaign, because a game needs a long run to pay back.
- **Video on Spotlight** fits a message; not a try-on, because
  video cannot be tried.
- **No Lens** fits most clients; the cost of a build is rarely met by
  a local business's reach.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Device list named; budget table filled; no text growth hacks; Arabic
text proofed; sponsored reach only with the managing-director agent's approval.
