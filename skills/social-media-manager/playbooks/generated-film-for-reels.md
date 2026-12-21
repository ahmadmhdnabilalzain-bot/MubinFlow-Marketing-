# Generated film for reels and stories (the `film` ask)

A reel or a story is a video and carries exactly one of two asks: `motion`
(one studio component laid over the plate) or `film`. Ask for `film` when
the piece is a person speaking to the camera, or a short scene that moves
on from one moment to the next, and a text component cannot carry it.

A brief that asks for a person speaking, a baker or an owner talking to
the camera, or a scene that moves from one moment to the next, is a `film`
reel. Do not answer it with a text `motion`: a text component cannot make a
person speak. Use `motion` only when the reel is words or figures on the
picture.

`film` = { speaker?, shots, dub? }.

- `shots`: one to twelve shots, each { scene, seconds, line? }. A scene is a
  place, a subject and the light, in English words, with no text on screen.
  `seconds` is 2 to 8. The whole film is at most 60 seconds. A shot with
  `line` is a spoken shot; a shot without it is silent. At most one shot
  carries a line, in the speaker's language, at most 160 characters.
- `speaker`: needed only when a shot has a `line`. { look, voice: { id,
  language } }. `look` is one sentence about an invented adult in modest
  dress (no name, no likeness of a real person, no child, no uniform).
  `voice.language` is "en" or "ar": the line is written in that language.
  The voice is bound to the speaker for every shot, so the person sounds
  the same throughout. Voices you may use: EXAVITQu4vr4xnSDxMaL (a woman),
  JBFqnCBsd6RMkjVDRZzb (a man); each speaks English or Arabic.
- A silent shot that follows another shot starts from the last frame of
  the shot before, so the film moves on from where it stopped. The first
  silent shot starts from the plate picture you describe.
- `dub`: "ar" or "en", the other language than the voice. The spoken shot
  is dubbed into it and the mouth is re-timed to the new sound. Ask for it
  only when the client wants the same spoken reel in the other language.
- The line is the client's own words and holds no price, offer, date or
  claim the brief does not hold.

Length: the standard reel is 30 to 45 seconds and a film may reach 60 in
the few cases that need it; with no length named, aim at 45. For a film
past one take, write `script` and `seconds` instead of `shots`: `script` is
the beats in order (a scene in words, or { scene, line?, seconds? }), and
`seconds` is the whole film (at most 60, whole numbers). Code cuts each beat
into shots of 2 to 8 seconds, chained so the film moves on from where each
shot stopped. A film over 60 seconds is refused; so is one whose estimated
spend, with what the order has spent, passes the order's cap, and nothing
is made then. A `script` carries no `shots`; one beat may carry the line.

Code measures every spoken film: the mouth against the sound, and the
speaker's face across the shots. A film that fails a measure is reported
to you with the figures, so keep a spoken line short and the speaker
plain.

Example: { "kind": "reel", "film": { "speaker": { "look": "A woman in her
thirties in a plain abaya and headscarf, at a bakery counter", "voice": {
"id": "EXAVITQu4vr4xnSDxMaL", "language": "en" } }, "shots": [ { "scene":
"She stands at the counter in morning light and greets the camera",
"seconds": 5, "line": "Fresh from the oven at seven, come by." }, {
"scene": "The tray of loaves slides onto the counter", "seconds": 3 } ] } }
