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

`film` = { speaker?, shots, prepared, title? }. A trailer or launch film
carries a `title`; a social film may. The title's fields come with the
order's instructions. A brief that asks for no title gets none.

`prepared` is the film's prepared list and every film carries it (the
method is in `media-generation`, `film-method.md`). Settle the story
before the shots. Write the parts that are words:

- `beatSheet`: { kind: "social", pace } (a trailer or launch film: its
  acts, each { act, shots, secondsAShot }), and `aspect`: "9:16"
  (inside `prepared`; the film's own `shape` is the ad or short-film name).
- `story`: scenes, each { line, place }.
- `look`: { light, colour, lens, texture }, light from named sources.
- `storyboard`: a frame per beat, { beat, who, size, camera }.
- `clothes`: each { who, wear }, set against the room.
- `shotList`: one line a shot: { shot: "s1", action, camera, lens, framing
  ("close-up", "medium" or "wide"), person (true or false), placement,
  sound: { music: "none", speech }, refs: [{ name, job }],
  blender: { none: why }, model, reason }. Music is "none" and the film
  has no `beat` or `score`; no Emirati dress or dialect; speech is words
  or "none"; a shot under 3 s is made longer; a line runs at 2.5 words a
  second at most; no words on screen.
  People moving fast or a travelling camera need a Blender version, which
  no seat can make yet: keep the camera still or slow.
  The model is "muse_video_2_0" (the default; 4 s at least, no `endsOn`)
  or "happy_wan"; the reason is written from the kept side-by-side results
  (`org/film-model-results.json`), and the film's test take settles what
  they do not.
- `places`, `props`, `cast`: name each; their pictures and the `testTake`
  are files made later. A film with no people writes { "none": "why" } for
  `cast` and `clothes`, one with no product for `props`.

No paid call is made until every part is on file: never invent a file name.

- `shots`: one to twelve shots, each { scene, seconds, line? }. A scene is a
  place, a subject and the light, in English words, with no text on screen.
  `seconds` is 2 to 8. The whole film is at most 60 seconds. A shot with
  `line` is a spoken shot; a shot without it is silent. At most one shot
  carries a line, in the speaker's language, at most 160 characters.
- `speaker`: needed only when a shot has a `line`. { look, voice: {
  language } }. `look` is one sentence about an invented adult, 21 or
  older, in modest dress (no name, no likeness of a real person, no
  police, military or official uniform, no kandura, ghutra, agal or
  Emirati abaya and shayla, not presented as Emirati).
  `voice.language` is "en" or "ar": the line is written in that language.
  Name no voice id: the voice is cast for each film from the live list,
  to the age, gender and accent the prepared list gives the speaker, and
  is then held for every shot, so the person sounds the same throughout.
- A silent shot that follows another shot starts from the last frame of
  the shot before, so the film moves on from where it stopped. The first
  silent shot starts from the plate picture you describe.
- Do not ask for `dub`: it moves a mouth on a finished clip, which no tool
  of ours does (`org/settled/README.md`). The other language is its own
  film, the speech made in the shot, or the voice is off screen.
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

Hold a place and a second person across the shots. `film.place` says what
to take from the reel's own picture (its layout and light: "the bakery
counter and its marble top"); that picture is the place reference.
`film.guest` is { look } for a second invented adult in modest dress (the
same dress rule), who does not speak. A shot's
`with` lists the tagged pictures it holds, from
"speaker", "place" and "guest": a spoken shot holds all of those the film
declares; a silent shot holds none unless `with` names them, and then it is
made from those pictures and not from the last frame. `endsOn` ("plate" or
"speaker") makes a silent shot end on that picture; it is for a silent shot
with no `with`. A speaker or a guest may carry `bible`: { face, hair, build,
skin, wardrobe, signature }, each a few plain words, written into every
prompt the person is in. Declare only what a shot uses.

`extends`: true on a silent shot after the first makes it continue the shot
before, in the same picture and motion, instead of starting from that
shot's last frame. Use it when one move should run on without a cut. Its
`seconds` are the new seconds and count toward the 60; it takes no `with`
and no `endsOn`, and a spoken shot cannot extend. The shot before is written
to end still moving; the model bills the earlier film's seconds again.

Name the camera in every scene: one move, a lens and the light, in plain
words ("slow push-in, 85 mm lens, warm window light"). Code completes what
a scene leaves out (locked-off for a speaker, a slow push-in for a silent
shot, a lens by the framing, soft window light) and refuses hollow words:
a genre or quality word (cinematic, epic, beautiful, 8k, stunning) and any
request for words on screen. Say what is seen instead.

Code measures every spoken film: the mouth against the sound, and the
speaker's face across the shots. A film that fails a measure is reported
to you with the figures, so keep a spoken line short and the speaker
plain.

Keep the plan and say what you applied. Every shot carries `applied`:
[{ id, how }], the ids of the segments you were given that you applied
there (ids as the segment headings give them, never invented) and one line
on how. Code refuses an id your own step did not read, and the reviewer
reads the same segments and checks each claim against the film. A shot may
also name `subject`, `action`, `camera` and `light`; each must reach the
prompt, and the prompt may hold no person and no words on screen that the
plan did not ask for. When the piece is an ad, an explainer, a launch, a
testimonial or a short film, name it in `shape`, give the film's `length`
in seconds, and list `beats`: [{ beat, shots: ["s1"], applied }] in the
shape's order (an ad: hook, problem, solution, proof, cta), each beat on
the next whole run of shots, with its timing inside `length`. The seat is
then given a sheet of every shot against what the film's description shows;
a shot the film does not show returns the piece with that reason.

Syntax only, never a piece: this fragment has no `prepared`, runs far
short of 30 seconds and its words are placeholders.

Example: { "kind": "reel", "film": { "speaker": { "look": "A woman in her
thirties in a plain long-sleeved blouse, at a bakery counter", "voice": {
"language": "en" } }, "shots": [ { "scene":
"She stands at the counter in morning light and greets the camera",
"seconds": 5, "line": "Fresh from the oven at seven, come by." }, {
"scene": "The tray of loaves slides onto the counter", "seconds": 4 } ] } }
