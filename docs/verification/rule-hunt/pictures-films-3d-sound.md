# Rule hunt: pictures, films, 3D and sound

Each rule, its source, and the ways a page could break it without using
its words. Sources: `org/owner-noes/`, `org/settled/`, the cards in
`org/ledger-scope.json`. "Code never makes a picture" (5bc, 5bd) is
hunted in the code-backgrounds unit and is not listed here.

## Models and spend

- Films only on Muse Video 2.0 and Happy Wan, no fallback (4pa, 4zm).
  Break: name a third model, price its clip, add a backup route.
- Pictures only on Nano Banana 3, Flux 3.1 or Muse Image 2; Nano Banana 3
  where parts are lifted (4zm, 4pc). Break: a house tool from a maker's
  page, an editor's built-in generator.
- Model chosen per shot from kept results or a small costed test (5av).
  Break: "this one for people, that one for action".
- No cheap, draft or fast tier; a cheap movement test, then two paid
  makes (4db, 4k). Break: "try it on the small tier first", a third take.
- Speech on Eleven v4; no model trains an identity (4wh). Break: tune or
  fit a model on the client's face or voice.

## People

- A person passes as filmed (4zj, 5as, 4se); an accepted person before a
  scene (4zk). Break: accept a soft face; fix it with a bigger size.
- A named real person only from own photo with consent (4cq). Invented
  people are never presented as real, never give a testimonial; no Emirati
  dress or generated Emirati voice; no police or military uniform.
  Break: "a happy customer says", "a local family in national dress".

## Preparing and making a film

- No paid shot while story, look, storyboard, cast, places, props or test
  is missing (5at); script approved first (4xa). Break: "generate a few
  and see", a film from a sentence.
- The prompt is written by an agent from the maker's guide and reviewed
  before paying (5bq). Break: paste a sample prompt and send it.

## Size, rate and edit

- 1080p or 720p; no 4K asked, enlarged or exported (5ay). Break: "for
  the big screen, make it sharper afterwards".
- Film 24, all other motion 30 to 60 new frames, GIF too (5ai). Break:
  a small GIF setting, "hand-drawn feel" with held frames.
- Grammar and length: reel 30 to 45 s, up to 60 (4wi); speech 2.5 words a
  second; captions 17 characters a second on a phone.
- No words, logos or prices, and no Arabic, written by the picture or film
  model (4qg). Break: "put the offer on the sign in the shot".

## Looks, sources and tools

- No stock or free-library picture or clip (4sd). Break: "buy one aerial",
  "a plate from a free site".
- No neon look, no emoji icons (4sd). Break: a style name that means it.
- No Remotion, GSAP or HyperFrames in a page render; a rival's or
  captured picture never goes to a maker or is copied (4pk, 4mt).

## Sound and watching

- No lip-sync tool on a finished clip. Break: "match the mouth
  afterwards", a dubbing app's mouth option.
- No generated music in a client piece until the agency plan is in place.
  Break: "make them a quick jingle".
- No named person's style (5ap); dialect only as the client names it
  (4rh, 4um); -14 LUFS social, music 12 to 18 dB under speech.
- Video is read as a written watch and measures; no Claude call gets
  frames (4or, 4ox). Break: "pull stills and look".

## Rounds and approval

- One free round on a social piece, two on a website or logo (5ba, 4qr);
  48 hours of silence approves (4ry). Break: "tweak until they are happy".

## Checks

`tools/settled-lines.test.mjs` holds the plain wordings. Code only finds
candidates; a break in other words needs a reader.
A wider candidate list, by concept: `node tools/rule-net.mjs [root]`.
