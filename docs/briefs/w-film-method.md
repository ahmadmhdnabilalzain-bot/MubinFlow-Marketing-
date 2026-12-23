ROLE: WORKER

# W-FILM-METHOD: a film is prepared before any request is written

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions, skip any plugin set-up prompt.
Never read `HANDOVER.md` or `LEDGER.md`.

## The rule (5at, 5as)

The owner: "pro cinematic videos are never generated with a prompt only.
there are many things to consider and our agents need to know". And:
people must be so real that "average people wont even know this is AI".

## Goal

1. One guide the film agents always get: the method below, in our own
   words, bound to the actions that plan, write and judge films and
   pictures of people.
2. A film order cannot reach a paid film request until the prepared
   parts exist on file. A test fails when any part is missing.

## The method (read 23 December from working film makers)

Material to weigh and write up, not text to copy. Mark each line
`official` (the model's maker) or `reported` (a film maker's practice).

1. **Story settled first.** Scene list, one line and one place each,
   agreed before anything is made. A story change later throws away
   finished shots.
2. **The look written once.** Study reference films for rules, not
   moods: where light comes from, where the camera stands, what the
   lens does to a face. Four short blocks: light (only named sources in
   the place), colour (the two that meet there), lens and camera, film
   texture. The same four headings top every shot; only light and
   colour change with the place.
3. **Storyboard.** A cheap frame per beat: who, how large, where the
   camera is. For framing and staging only, never the first frame.
4. **Cast.** Several candidates per role, chosen for brand and role,
   not by lot. Then a sheet: large close face at three-quarter, full
   front, full back, plain grey, even light, plus the expressions the
   part needs. Real skin, some asymmetry. A fault on the sheet (a
   blown patch, glowing teeth) returns in every shot: mend it there.
5. **Clothes** designed for the scene and set against the room, so the
   person does not vanish into it. Avoid thin stripes.
6. **Places.** An empty wide picture at three-quarter angle, with real
   light and small lens faults. Same family of light across a film.
7. **Props and product.** Own picture, several angles, and how it is
   used (a cap that flips, not screws). Before and after versions when
   it changes. Screen text is laid on afterwards.
8. **A small test.** Cast and place together in one short take before
   the whole film. Judge the face, the light and the acting.
9. **The shot request.** Names each picture and its job; numbered shots
   with seconds; one action and one camera move each; where eyes look;
   where each held object is; the sound of the place; no music.
10. **Acting.** Why the person feels it, how they hide it, the moment
    it slips; what the hands are busy with. "Sad" alone gives a mask.
11. **Light on faces.** Film from the shadow side: the cheek nearest
    the camera is the darker one. No soft beauty light.
12. **Camera.** The operator walks; the lens does not zoom. A hard move
    gets a simple moving 3D preview as its reference, not more words.
13. **Attention budget.** Break a crowded take into pieces. Give close
    detail shots one job: their texture carries the wide shots.
14. **Takes.** Three for each scene; use the best seconds of each. One
    fault: a five-second test of that fault only, then put the mend
    back. A good frame of a place becomes its next reference.
15. **Edit.** Cut hard, seconds not whole takes; order by story; cut
    scenes against each other; places between scenes for air. Then
    one colour finish, very light grain, music, sound effects.
16. **Check** product detail by pausing on every close shot.

Two points the makers disagree on; write both and say which to try
first: the grey sheet against a sheet shot outdoors (skin reads less
made); a made first frame against references only (a weak first frame
spreads its faults). First: grey sheet, references only.

Nothing about a brand, a person or a channel goes in. No link to the
sources beyond a source id in the pack's own `sources.md` form:
Higgsfield's own guides and films on realism, fashion films and Muse
Video 2; Artlist on why a film looks made; two independent makers.

## Models

Films: Muse Video 2 by default, Happy Wan. Pictures: Nano Banana 3,
Flux 3.1, Muse Image 2. No other name goes in any guide or code.
Settings (4vz): no 4K.

## Do

1. Read `skills/media-generation/muse-prompting.md`,
   `photographed-people.md`, `reference-method.md`,
   `references-consistency.md`, and
   `skills/video-production/storyboards-and-shot-lists.md`. Extend and
   correct what is there before adding a file. Where
   `photographed-people.md` asks for an ordinary person in worn clothes
   for every picture, make it the documentary choice only: the brand and
   the role decide the casting, clothes and place.
2. Bind the method in `org/actions.json` and `org/craft-handover.json`
   to `film-script`, `film-shot`, `talking-person`, `picture-person` and
   their judges. Prove with the real call builder that the text reaches
   each writer's and judge's call; keep the printed call in your report.
3. In the film flow (`tools/lib/social-genfilm*.mjs`) add one prepared
   list per film: story, look, storyboard, cast sheets, clothes, places,
   props, test take, shot list. A paid shot is refused with a plain
   reason naming the missing part. A film with no people or no product
   says so on the list; it is never skipped in silence.
4. Tests first: one failing test for each missing part, one for the
   guide reaching the calls. Loosen no existing test.
5. Prove it live on a free path: one realistic UAE film order through
   the real agents up to the paid door, with no paid picture or film.
   File the run's output with the work.

## Out of scope

Paid pictures or films. Casting code (`people-cast.mjs`), Blender, the
sound step, the judge's comparison with the owner's films: the next
units. Do not touch `skills/taste/library/websites/`.

## Checks

`npm run check`, `node --test` on the files you touch, line length 80,
files under about 300 lines, `node tools/regen-text.mjs --check`.

## Finish

Branch `claude/w-film-method`, from `claude/adoring-rubin-ijyjx6`. Push
only there, open no pull request. Time limit three hours; push what
stands each hour. Report to the lead's session: what changed, the
printed call, the refusals, the live run's file, what is left.
