# Sources of the how-to recipes (24 December)

Cases, finder and standard: branch claude/w-clean-pool-finder. Cheap list:
claude/w-clean-pool-cheap. Rules and blacklist: the clean pool. Old pool
files are under `skills/`; taken only as material, nothing copied whole.
Picture numbers come from the cases' own tables; the sheets themselves
were not fetched.

| Recipe | Sources |
|---|---|
| T1 idea | R1-R3, 5cm; creative-director concept-routes, ownable idea |
| T2 five | R8, 4rf, B51; concept-routes (levers, swap test) |
| T3 card | R9, R11, 4qn; standard.md |
| T4 page | R18, C8-C13, C111; finder "by need"; casa-momo, on-energy |
| T5 reason | R7, 5cm, R10, B43 |
| T6 depth | R12, 5bb; cases m2-clinic, on-energy, kombu, rivian |
| T7 brief | 4xs, B52 |
| T8 no case | finder "when no case is near" |
| T9 missing | R2-R4, R15, B19, B20, B46 |
| H1 type | R19, 5bb, 4lu; own page run; design-foundations type |
| H2 scroll | B26; own page run; web-developer video-led-pages |
| H3 mask | own page run |
| H4 panel | 5cb, R18; own page run (CSS view transitions) |
| H5 model | 5be, 5ai; own page run; web-developer 3d-asset-rules |
| H6 film | 5ay; own page run; video-led-pages (loop, poster) |
| H7 speed | 5bb, R22; own page run |
| H8 motion | B29; own page run |
| H9 states | 4xq, R23; design-foundations interface; own page run |
| H10 enquiry | B54, R27, C88, C89; web-developer forms-crm-whatsapp |
| H11 phone | R23, 4sh; design-foundations phone |
| H12 Arabic | 4rh, 5bf, C101-C107; rtl-mirroring; own page run |
| T10 pictures | B43, B17, C50, C51, R10 |

| T11 | door worker's gap list; C72, C76, B27; open-motion-stack,
  video-led-pages, design-foundations grids, product-and-place-fidelity;
  own page run |

## how-to-move.md

M1 C79, B29; M2-M5 the owner's four moments as the lead quoted them (R9);
M6-M11 the cases named in each; M9 entrances, M12 film-scrub runs; each
figure from `move-panels.html`, `move-dive.html`, `model.html`,
`entrances.html`.

## The door worker's 12 gaps

| Gap | Where covered |
|---|---|
| 1 scroll scenes, masks, pinning | H2, H3, M7, M12; grid T11 |
| 2 hover, press, pointer, touch | M3, M4, M6, H9 |
| 3 text-in, type motion | M9 |
| 4 page changes, loaders | H4, M5, T11 opening |
| 5 live 3D | H5, M6 |
| 6 tool choice | T11 lightest first |
| 7 made 3D, film, scrubbing | T6, H6, M12 |
| 8 phone, widths, motion, no script | H8, H11, H12, M9, H5 poster |
| 9 speed, images, fonts | H7, T10, base. No byte budget: B31 says |
|  | size alone is no judge |
| 10 type, colour names, grid | H1, base, T11. No OKLCH recipe: the |
|  | colours come from the brand, not maths |
| 11 true product and place | T10 point 7 |
| 12 forms, WhatsApp | H10 |

## Arabic line height

`how-to/arabic-lines.cjs` (ink above and below, Plex Arabic, 40, 64 and
115 px): plain headlines need 1.35 to 1.39 of the size; with stacked
vowel marks 1.66-1.67 (weight 400) and 1.74-1.75 (600). This is the worst
case of a tall mark under a deep tail.

## The pages that ran

`how-to/` holds them. Run:
`THREE_DIR=<unpacked three@0.187.0> node run.cjs <empty folder>`.
ffmpeg makes a test card for the film and poster; the model is the repo's
stand-in bottle. No model generated anything. Result:

```
desktop scroll-scene {"fcp":null,"top":"0.0000","mid":"0.5000","end":"1.0000",
  "back":"0.5000","top2":"0.0000","fps":61}
desktop clip-grow {"fcp":28,"start":"circle(6% at 50% 60%)",
  "mid":"circle(45.5% at 50% 60%)","end":"circle(85% at 50% 60%)","fps":61,
  "corners":{"320x568":4,"390x844":4,"844x390":4,"1440x900":4,"1920x1080":4},
  "reduced":"none"}
desktop panel-walk {"fcp":44,"url":"panel-page.html","ms":72,
  "transition":"true","back":"panel-walk.html"}
desktop states {"fcp":44,"h1":"878x115 115.2px","h2":"351x46 40px",
  "body":"455x27 18px","input":"301x48 18px","button":"138x48 18px",
  "focus":"3px","error":"Enter your mobile, for example 050 123 4567",
  "busy":"Sending","sideways":0}
desktop arabic {"fcp":40,"h1":"115.2px/161.28px","body":"18px/32.4px",
  "linkLeft":1273,"numberLeft":86,"font":true,"sideways":0}
desktop film {"fcp":68,"src":"loop-1080.mp4","muted":true,"playing":true,
  "size":"1920x1080","seconds":6,"mutedAfterPress":false,"reducedSrc":""}
desktop entrances {"fcp":28,"atStart":[0.95009,0],"scrubStart":0,
  "scrubMid":2.89,"scrubBack":0,"dragMoved":1.8,"afterJump":[1,0],
  "scrolledBack":[1,1],"columns":12,"noScript":[1,1]}
desktop move-panels {"fcp":36,"early":["ry10 z0 rx-16 s1 o0.793013",
  "ry0 z30 rx-25 s1 o0.396217","ry-8 z0 rx-34 s1 o0.2"],
  "rest":["ry10 z0 rx-10 s1 o1","ry0 z30 rx-10 s1 o1","ry-10 z0 rx-10 s1 o1"],
  "lean":"ry8 z30 rx-2 s1 o1","hover":["ry0 z0 rx0 s1.04 o1",
  "ry0 z30 rx-10 s1 o0.55","ry-10 z0 rx-10 s1 o0.55"],
  "walkedTo":"panel-page.html"}
desktop move-dive {"fcp":36,"a":{"cloud":0,"rooms":"100","mark":"72,54"},
  "between":{"cloud":1,"rooms":"110","mark":"384,234"},"b":{"cloud":0,
  "rooms":"010","mark":"696,414"},"c":{"cloud":0,"rooms":"001","mark":"1320,
  774"},"back":{"cloud":0,"rooms":"100","mark":"72,54"},"fps":60,"state":"b",
  "calmStage":"static"}
desktop model {"fcp":52,"calls":13,"tris":63428,"released":3.58,
  "coastsTo":4.24,"posterWhenModelFails":true,"failureReported":true}
phone scroll-scene {"fcp":null,"top":"0.0000","mid":"0.5000","end":"1.0000",
  "back":"0.5000","top2":"0.0000","fps":61}
phone clip-grow {"fcp":28,"start":"circle(6% at 50% 60%)",
  "mid":"circle(45.5% at 50% 60%)","end":"circle(85% at 50% 60%)","fps":61,
  "corners":{"320x568":4,"390x844":4,"844x390":4,"1440x900":4,"1920x1080":4},
  "reduced":"none"}
phone panel-walk {"fcp":44,"url":"panel-page.html","ms":82,"transition":"true",
  "back":"panel-walk.html"}
phone states {"fcp":36,"h1":"305x40 40px","h2":"210x28 24px",
  "body":"343x49 16.175px","input":"277x48 16.175px",
  "button":"277x48 16.175px","focus":"3px","error":"Enter your mobile,
   for example 050 123 4567","busy":"Sending","sideways":0}
phone arabic {"fcp":40,"h1":"40px/56px","body":"16.175px/29.115px",
  "linkLeft":294,"numberLeft":23,"font":true,"sideways":0}
phone film {"fcp":48,"src":"loop-720.mp4","muted":true,"playing":true,
  "size":"1280x720","seconds":6,"mutedAfterPress":false,"reducedSrc":""}
phone entrances {"fcp":32,"atStart":[0.950044,0],"scrubStart":0,
  "scrubMid":2.89,"scrubBack":0,"dragMoved":1.8,"afterJump":[1,0],
  "scrolledBack":[1,1],"columns":4,"noScript":[1,1]}
phone move-panels {"fcp":44,"early":["ry10 z0 rx-11 s1 o0.792796",
  "ry0 z30 rx-23 s1 o0.39582","ry-8 z0 rx-34 s1 o0.2"],
  "rest":["ry10 z0 rx-4 s1 o1","ry0 z30 rx-4 s1 o1","ry-10 z0 rx-4 s1 o1"],
  "walkedTo":"panel-page.html"}
phone move-dive {"fcp":32,"a":{"cloud":0,"rooms":"100","mark":"20,51"},
  "between":{"cloud":1,"rooms":"110","mark":"95,219"},"b":{"cloud":0,
  "rooms":"010","mark":"171,388"},"c":{"cloud":0,"rooms":"001","mark":"323,
  726"},"back":{"cloud":0,"rooms":"100","mark":"20,51"},"fps":61,"state":"b",
  "calmStage":"static"}
phone model {"fcp":52,"calls":13,"tris":63428,"released":1.05,"coastsTo":2.07,
  "posterWhenModelFails":true,"failureReported":true}
slow-line states first content ms 356
slow-line film first content ms 348
failed pages: 0
```

`first-contentful-paint` is null where a page has no text or picture. The
frame rate is headless with plain boxes; live 3D on a graphics chip was not
measured. Faults the runs found, now in the pages: compressed GLB needs the
meshopt decoder; glass on a clear canvas renders white; `dir="ltr"` on a
flex item flips its own inline margin.

## Three fresh readers (24 December)

Sonnet subagents given only `clean-pool/websites/`.

- Riding school concept: asked about generated horses and yards, the booking
  bar, sticky scroll against C82, "tilt is not asked", UAE facts to ask,
  unfetched pictures. All answered in the pages.
- AC repair page plan: asked about WhatsApp, the form's receiver, film or
  3D when both fit, air shown, arrival time, quotes, pictures. Answered.
- Clip mask: built it from the page; found the end radius left two phone
  corners bare, no words layout, hidden links taking the Tab key, dark
  ground links. Fixed; corners now measured at five sizes.

Film drag (`entrances.html`): 1.8 s of film moved by the hand, both widths.
One earlier run failed once on the phone `move-panels` walk: "Transition was
aborted ... opt-in disabled" (page error). The next run passed; the cause
was not established.

First pair of concept readers: both built one pinned stage, a switch, a
travelling mark and a paper slip that became the button, copied from the
one worked example. Replaced by a table of page forms; tested again.
