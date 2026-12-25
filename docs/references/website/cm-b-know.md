# Playbook: 3D and immersive website blocks (web-b), one recipe each

Use when a client's site order asks for something a flat page cannot
do: a product that opens into parts, a hero with light and smoke, text
set inside a 3D scene, a film on a device screen, a scene that opens
from a frame, a tour of a showroom, sound, a product shown in the
buyer's own room. Each recipe below is one block in
`packages/site-runtime/src/web-b/<name>/`. The maker mounts the block;
it never rewrites it.

Trigger: a brief with "3D", "interactive", "immersive", "scroll story",
"see it in your space", "launch page" or a named effect from the table.
Inputs: the client's own media and models, the languages the client
chose (Arabic is Modern Standard unless they ask), the device mix of the
client's customers, the approved wording.
Output: the page with the chosen blocks mounted, a poster for each, a
`qa-report` with the form each block took on a phone and on a desktop.

Verified: 2026-12-21 against the merged code, every recipe (the alpha
loop and the adaptive film included). Rules of thumb here are our
judgement and carry `[judgment]`. A block is placed on an order only
when the pool's list of placeable blocks names it; a test checks each
recipe's mount and options against `org/web-blocks.json`.

## 0. Rules that hold for every block

1. **The poster is the floor.** Every block returns a form: full,
   phone, or still. No WebGL, a data saver, low memory or reduced
   motion gives the still, and the poster in the HTML stays. A page
   with the script off still reads. Done when each block's poster
   shows with script blocked.
2. **Nothing moves on load.** Motion starts from the reader's scroll,
   pointer or tap. Under reduced motion the block rests on one frame.
3. **A phone gets fewer.** Caps are per tier and the page cannot raise
   them: fewer strands, a smaller fluid grid, fewer shards, no light
   shafts. Do not promise a phone the desktop look.
4. **A refusal is a result.** A block that cannot do the job says why
   (no named parts, a clip over ten seconds, no screen mesh) and leaves
   the poster. Read the reason, fix the input, do not force.
5. **Every block has `dispose`.** Call it when the section leaves.
6. **Own the files.** Models, atlases, sounds and the viewer script are
   hosted on the client's own domain. UAE clients: Arabic pages mirror
   the layout (right to left); the portal and loader do this by `lang`.
7. **Say what it is, not how it was done.** No wording that claims a
   device feature the reader's phone lacks.

## 1. Choosing a block

| The client wants | Block | Floor when it cannot run |
| --- | --- | --- |
| a product opening into named parts | explode | poster, labels |
| a model that moves on scroll (a door, a watch) | clip | frame zero |
| a model that bursts into pieces | shatter | whole object |
| a film or app shown on a device screen | screen | poster on glass |
| a scene inside a frame that grows to fill the page | portal | card on phone |
| light, mist, smoke over a 3D hero | atmos | still |
| colour grade, dither, mirror floor | post | ungraded render |
| ink or smoke that follows the pointer | fluid | the gradient shader |
| hair, fur, grass, fabric fringe | strands | no mount, poster |
| lettering inside a 3D scene | msdf | the real DOM text |
| many elements, three or more stops each, one timeline | keys | CSS look |
| smaller, faster textures | ktx2 | webp fallback |
| a real intro wait with true progress | loader | none, page shows |
| sound the reader asks for | audio | silent |
| "see it in your room" on a phone | ar | poster, Quick Look link |
| a cut-out product loop over any colour | alpha | sequence, then still |
| a long film that adapts to the line | hls | poster |

Pick one hero block and at most two supporting ones per page
[judgment]. A page with six effects is slow on the phones UAE
customers mostly use, and none of them is remembered.

## 2. Recipes

### 2.1 explode: a product opens into parts
Use for a watch, a kitchen mixer, a lock, a perfume cap, a device.
Model: one GLB whose parts are separate nodes named `part_<name>`
(the prefix is `part_` unless the page sets another). A model with no
named parts is refused: name them in the model first.
Call: `mountExplode(el, env, { glbUrl, prefix?, outline?, snap?,
mode?: "pin" | "pass" })`. Scroll opens the parts along their own axes;
each part gets a label; `outline: true` adds the edge layer.
Check: closed at the top of the section, open at the bottom, labels
readable in Arabic when the page is Arabic. Phone keeps labels.
Done when the poster and labels show with the model blocked.

### 2.2 clip: a model that moves on scroll
Use for a door that swings, a lid that lifts, a sleeve that unrolls.
Model: a GLB with an animation clip (morph targets, skin or node).
Call: `mountClip(el, env, { glbUrl, clip?, trigger?, maxSeconds?,
mode? })`. A clip never starts on load. A clip over ten seconds, one
with no tracks, or no clip at all is refused with a reason.
Keep the clip short and one-purpose; cut a long one into two blocks
[judgment]. Done when scrolling back reverses it exactly.

### 2.3 shatter: a made object bursts into shards
Use for a one-moment reveal on a launch page. The shards come from
asset-pipe's fracture: one GLB, a node `shard_<i>` for each piece.
Call: `mountShatter(el, env, { glbUrl, shards?, mode? })`. Scroll sets
the burst and nothing else moves it. Tier caps: 48 groups on a desktop,
16 on a phone; extra shards ride with their nearest kept one. Fewer
than two shards is refused.
Use it once a page. It reads as spectacle, not as information.
Done when the whole object shows under reduced motion.

### 2.4 screen: a film or app on a device screen
Use for an app, a dashboard, a showroom film shown on a phone, tablet
or monitor model. Model: a GLB with a mesh named for its screen.
Call: `mountScreen(el, env, { glbUrl, screen, video?, videoPhone?,
poster?, canvas?, sway? })`. The video is muted, loops, and plays only
while the block is on screen; any failure puts the poster on the glass.
Give `videoPhone` a lighter file. No screen name, or nothing to show,
is refused. Done when the poster shows on the glass with video blocked.

### 2.5 portal: a scene inside a frame that grows into the page
Use to move a reader from the outside of a place to the inside: a
building to its lobby, a shop front to its shelves.
Call: `mountPortal(el, env, { outer, inner, innerColour?, mode?,
section? })` where `outer` and `inner` are layer builders for two
scenes. Desktop uses a stencil mask; a phone gets the second scene in a
small rounded card instead. Right-to-left mirrors the frame.
`stats()` reports draws per layer. Done when the page is readable at
frame size zero and at full size, and the card form works on a phone.

### 2.6 atmos: fog, light shafts, smoke ribbons
Use over a 3D hero to give depth.
Call: `mountAtmos(renderer, scene, camera, env, { fog?, rays?,
ribbons? }, { light?, syncTiming? })`. Returns `null` when WebGL is
missing or a data saver is on, so the page keeps its still. A phone
keeps fog and a few ribbons and drops the shafts. Use
`createFrameMeter` to read real frame cost and drop a layer if the
meter shows the tier is missing its budget. Done when the report shows
the tier and the layers kept.

### 2.7 post: grade, dither and a mirror floor
Use when a scene looks flat or bands in dark gradients.
Call: `buildGradedPost(renderer, scene, camera, env, want, assets)`
with `want` = `{ lut?, dither?: "blue" | "ordered", reflect?, bloom?,
dof? }`. `planGrade` returns `null` for no WebGL or a data saver. The
grade and dither run after the output pass, so they act on the picture
the screen shows. The mirror is one extra small draw, only when a floor
is asked for. A LUT is capped for the tier (`capLut`). Choose blue noise
for large dark gradients, ordered for a phone. Done when the pass names
returned are the ones asked for, and no more.

### 2.8 fluid: ink under the pointer
Use for a section background that answers the cursor.
Call: `mountFluid(host, env, { ink?, base?, force?, sim?, dye? })`.
Needs WebGL2 and a renderable half-float target; otherwise the section
keeps the `fluid-gradient` shader, so there is never a hole. Reduced
motion gets one still frame. Grid caps: 192 sim and 768 dye on full,
96 and 384 on a phone, whatever is asked. Keep `ink` and `base` in the
client's palette. Done when `mode` reads live, still or fallback and
the page is correct in all three.

### 2.9 strands: hair, fur, grass
Use for a salon, a grooming brand, a garden or a fabric fringe.
Call: `mountStrands(host, env, { count?, points?, length?, width?,
surface?, root? })`; returns `null` without WebGL or on a data saver.
Caps by tier: 3000 strands and 10 points on a desktop, 800 and 6 on a
phone. Reduced motion gives one settled frame with no loop. Do not use
it to show a real person's hair as a result claim: it is an
illustration, not a before and after. Done when the poster stays on a
null return.

### 2.10 msdf: lettering inside a 3D scene
Use for a number, a label or a headline that lives in the scene and
stays sharp at any size.
Call: `mountMsdfText({ atlas, texture, shaper, env, text, size,
maxWidth?, dir?: "ltr" | "rtl" | "auto", align?, colour?, parent? })`.
A still form means no mesh: keep the real DOM text, which is also what
a reader and a search engine see. Glyph caps: 640 desktop, 160 phone.
`setText` updates the line; `missing` lists glyphs absent from the
atlas. For Arabic the shaper must supply joined forms; test the atlas
with the client's actual words before approving. Done when the DOM text
stays in the page and `missing` is empty.

### 2.11 keys: many stops, one timeline
Use when several elements need three or more stops each against shared
named anchors ("reveal", "hold", "leave"): a product page where text,
image and badge each have their own path.
Call: `mountKeys(group, env, { tracks: [{ target, stops: [{ at, look
}] }], anchors? }, { range?: "cover" | "contain", force? })`. At least
two tracks and three stops each; a stop or anchor outside 0..1 is
refused with a reason and nothing is touched. Native scroll timeline
where the browser has it, Motion otherwise, the last stop under
reduced motion. Done when `mode` reads native, motion or still.

### 2.12 ktx2: smaller textures
Use when a model's textures are the heaviest part.
Call: `loadModel(renderer, url, { basisPath?, dracoPath?,
fallbackUrl? })` (it builds the loader with `createGltfLoader`). A
`basisPath` turns KTX2 on; `chooseSource` falls back to the webp file
when the GPU has no compressed format. `textureFacts` reads back
which format the renderer holds: put that line in the
`qa-report` instead of assuming. Without the `toktx` tool the asset
step falls back to webp and says so.

### 2.13 loader: an intro wait that tells the truth
Use only when the assets are heavy enough to need it.
Call: `mountLoader({ manifest, lang, env, host?, arabicDigits?, capMs?
})`. Progress is the real byte share of the manifest; the wait ends at
six seconds whatever has arrived; a skip button ends it at once; a
repeat visit in the session shows nothing; a data saver shows nothing.
The page is in the HTML from the first byte; the strip never hides it.
Arabic pages can show Arabic-Indic digits. Done when the skip works by
keyboard.

### 2.14 audio: sound that waits to be asked for
Use for a story or product page where sound adds. Nothing is created
or fetched until the reader presses the visible toggle.
Call: `mountAudio({ items, env, lang, bindings?, chapters?, bed?,
volume?, host? })`. Each manifest item is a file the page serves or a
tone made in code; only manifest items are ever played. Cues play on
scroll chapters, hover and click; the bed ducks under a cue. A file
that will not load leaves that sound silent. Reduced motion gives a
still form with the toggle only. Keep the default volume low. Done when
the toggle labels read in English and in Arabic.

### 2.15 ar: see it in your space
Use for furniture, lighting, signage, a large product the buyer wants
to place in a room.
Call: `mountAr({ host, src, poster, alt, lang, env, arEnv, iosSrc?,
viewerSrc?, integrity?, scale?, placement?, fallbackUrl? })`. One
`<model-viewer>` with a poster; the AR button shows only where an AR
mode exists; on an iPhone with a USDZ file the still form is a native
Quick Look link. The viewer script is fetched when the block mounts,
from a file the site hosts itself. Where AR is missing, nothing in the
block speaks of AR. Device AR cannot be tested here: say so in the
report and test on the client's own phones before handover.

### 2.16 alpha: cut-out product loops
Use for a product that turns over any page colour: a bottle, a watch, a
shoe on a coloured section. The page holds the still from the first
byte; the loop replaces it only where the browser can show alpha.
Made by: `packWebAlpha` (the edit package) from matte output: a VP9
alpha `.webm`, an HEVC alpha `.mov` only where the encoder exists, an
image sequence with alpha and the poster. It decodes the webm again and
compares its alpha with the matte; a loop whose edges drift is refused,
never shipped. `sourcesFromManifest` turns the made manifest into the
sources below.
Call: `mountAlpha(host, env, { sources: { poster, webm?, mov?,
sequence?: { count, src } }, alt, section?, support? })`.
The picker reads `canPlayType`, never the browser's name, and tries,
best first: `mov` (a browser that plays HEVC alpha, which is WebKit),
`webm` (VP9 alpha, where `mov` is not played), `sequence` (the scroll
block's canvas, wiped before every frame so a cut-out never smears) and
`still`. WebKit with no `.mov` skips the webm, because its VP9 drops
alpha, and takes the sequence: that rung is an assumption, not tested
here. A file that fails to play drops to the next rung and `failed()`
says why. The loop is muted, loops, plays inline and pauses off screen.
Reduced motion and a data saver give the still; low memory skips the
video and takes the sequence. Done when each rung shows with
the others blocked, and the still reads with script off.

### 2.17 hls: adaptive long films
Use for a film over about thirty seconds on a page; a shorter film
stays one file [judgment]. A muted, looping film for a section, not a
film with sound.
Made by: `packHls` (the edit package): a three-rung ladder whose
keyframes fall on the same two-second marks, so a player changes rung
at any segment edge without a jump, with `master.m3u8`, one folder a
rung, `poster.jpg` and `hls.json`. Bandwidths are measured, not guessed.
Call: `mountHls({ host, base, film, env, lang, prefer?, bufferSeconds?,
support?, loadHls?, onRung?, onState? })` where `film` is the content
of `hls.json` and `base` the folder that holds it on the client's own
domain. It returns `{ form, video, plan, state, engine, rungs, play,
dispose }`.
Native HLS is used where the browser has it; `hls.js` (open licence) is
loaded only when it does not; the poster when neither can play or the
stream fails. A phone starts on the lowest rung and buffers ten
seconds, a desktop thirty. A data saver or reduced motion holds the film
behind a visible play button; a free film starts when seen and pauses
when it leaves the screen. The button reads "Play film" or its Arabic
and the frame mirrors in Arabic. Done when the poster shows with the
stream blocked and the film pauses off screen.

## 3. Page recipes

- **Launch page, one product:** explode as the hero, post for grade,
  loader only if assets are heavy, audio off by default.
- **Showroom or hospitality:** portal from the exterior to the interior,
  atmos for depth, msdf for the room name, Arabic mirrored.
- **App or software:** screen for the app on a device, keys for the
  supporting copy, no particles.
- **Furniture or lighting:** ar after a clip or explode shows the
  parts, with a Quick Look link for iPhone buyers.
- **Personal care:** strands as a quiet hero detail, fluid for a
  background, never a claim about results.

## 4. What the maker reports

For every block: the form it took (full, phone, still), the reason
when it refused, the frame cost on a phone-sized viewport, the poster
check with script off, and what was not testable (device AR, Safari
playback, an alpha codec the encoder lacks). No picture is called good
by the maker.

## 5. Mistakes

- Starting motion on load. Start it from scroll or a tap.
- Six blocks on one page. Choose one hero.
- A model with unnamed parts sent to explode or shatter.
- Burying the real text inside a canvas. Keep the DOM text.
- Promising AR, sound or a film without the floor behind it.
- Raising a cap to match the desktop look on a phone.
