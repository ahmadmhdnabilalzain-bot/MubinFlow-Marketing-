ROLE: WORKER

# W-CLEAN-POOL-MAKING: 3D, Blender and Nano Banana 3 in the clean pool (5cp)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 24 December: "Did the pool include all the 3D languages that we
need, like 3.js and stuff like that? Because these tools are a must ...
you definitely need to include with the guide how to use them properly."
And: "the prompt guide, the full guide from Nano Banana need to be
included. Of course, Nano Banana 3."

Base: claude/adoring-rubin-ijyjx6. Your message names ONE page of these.
Write for a seat that has never used the tool and must reach the level of
our 54 cases (`clean-pool/websites/cases/`). Read how-to-think.md,
how-to-build.md, how-to-move.md, rules.md and blacklist.md first: say
nothing twice, contradict nothing, point to them.

1. `make-3d-live.md`, branch claude/w-make-3d. three.js 0.187.0 in depth:
   scene, camera and lens, real light (environment, key, contact shadow),
   real materials (glass, metal, fabric, liquid, skin of the product),
   GLB loading and compression, textures, animation clips and scroll,
   picking and turning by hand, post effects and their cost, shaders
   (GLSL and TSL) for light, air and transitions but never to draw a
   picture (B14), WebGPU with its WebGL fallback, instancing, phone
   budgets, frame rate, loading, no-3D fallback, Arabic beside 3D,
   clean-up, and what goes wrong. Which cases show each.
2. `make-blender.md`, branch claude/w-make-blender. Blender FOR WEBSITES:
   when it is right (a film or stills made in advance; a model cleaned
   and prepared for live 3D; baked light), run without a screen, from the
   client's photo to a model, clean geometry, materials, light and lens
   that look photographed, camera moves timed to scroll, loops, render
   settings, transparent film, export to GLB, sizes, and what gives a
   cheap render away. Our own packs in skills/blender are the source.
3. `make-pictures.md`, branch claude/w-make-pictures. The FULL Nano
   Banana 3 guide: every point of Google's own guide, how a prompt is
   built (subject, place, light, lens, material, what the picture is
   for), references (how many, how each is named), edits, several turns,
   words inside a picture in English and Arabic, sizes and ratios
   (never 4K, 5ay), people who look real, products kept true, the
   client's logo, phone crops, what it does badly, the exact fields on
   our road, and ten worked prompts for ten unlike website scenes with
   the reason for each line. Sources: docs/benchmarks/makers/
   picture-nano-banana-3.md and -road.md, org/guide-coverage/
   nano-banana-3/, skills/generation-specialist/frameworks/
   makers-picture-nano-banana.md. Open Google's own pages again and
   check each point still stands; older versions' advice stays out.

4. `make-toolkit.md`, branch claude/w-make-toolkit. THE KIT, code side.
   Go through what our 54 cases needed (each case names its techniques)
   and what a website of ours may need: 3D scene helpers, post effects,
   physics, soft bodies and cloth, particles, fluid and water, glass,
   captured real places (splats), 3D words with Arabic, turning by hand,
   scroll and page movement, moving between pages, smooth scroll, drag,
   sound on a page, video tied to scroll, picture effects, maps, charts,
   model preparation. For each need name ONE road: our own package first
   (packages/scene-kit, env-scenes, shader-library, shader-extra,
   sdf-solids, particle-form, scroll-kit, site-shaders, depth-relight,
   scene-events, scene-sequence, asset-pipe; some are used by nobody: say
   whether each is worth using by LOOKING at it), else plain three.js or
   the browser, else an open library. A library comes in only when our
   own road is worse: licence free for commercial use read at its source,
   alive, no known hole, exact version, weight measured, seen running in
   a scene that meets the cases. The owner allows adding (5cp). GSAP and
   Remotion stay out. Install in the package that uses it, locked, with a
   test that it loads; then a recipe on the page. Say what was tried and
   refused, and why. A thing that looks cheap is not in the kit.
5. `make-materials.md`, branch claude/w-make-materials. THE KIT, ready
   materials: light environments, surface textures, 3D models, device
   frames, typefaces for English and Arabic with their pairings, icons,
   cursors, sounds. What we hold (org/element-library/, asset-pipe), what
   is missing against the 54 cases, and the best open source for each,
   the licence read at its source (CC0, OFL or as free). What is good is
   filed in our library with a checksum and fetched at build time, never
   other people's site pictures. Each kind: how to choose, how to use it,
   what makes it look cheap. Look at each piece you keep; drop poor ones
   from the kit (list them; delete nothing).

6. `make-secure.md`, branch claude/w-make-secure (5cq). The security every
   website of ours must have, for the seat that builds: headers and the
   content policy, forms (abuse, spam, checks on both sides), uploads,
   personal data asked and kept as little as possible, keys never in the
   page, sign-in and payment pages, third-party scripts, cookies and
   consent, dependencies, error pages, backups, domain and mail records,
   what differs by where the CLIENT hosts (we host nobody, 4qt). Each
   point: what to do, the code, how it is checked. Read what our site
   checks already refuse and close the gap: a rule code can tell becomes
   a check with a test that fails. No claim of compliance anywhere.
7. `make-words.md`, branch claude/w-make-words (5cq). Copywriting for
   websites, English and Arabic (Gulf): finding the one thing to say,
   headline, first screen, sections, proof, buttons, forms, errors, small
   print, product pages; the words beside a picture; length; a brand's own
   voice from its own words; and words that read as a PERSON wrote them:
   every known mark of machine writing with a weak line and its mend.
   Sources: our copy packs, the 54 cases' own words (short quotes),
   skills/ on human writing. Judged by meaning (5br), never by a word
   list alone. Nothing invented about a client: no made-up figure,
   review, award or promise. Ten worked before-and-after pieces for ten
   unlike UAE businesses.

8. `make-fast.md`, branch claude/w-make-fast (5cr). The technical standard
   of the best companies' sites. MEASURE it, politely and once each, on
   apple.com, nike.com, microsoft.com, stripe.com and six of our cases'
   own sites (never a site that refuses robots; a refusal is final):
   response headers, caching by kind of file, compression, HTTP version,
   preloads, fonts, picture formats and sizes, video streaming (ranges,
   HLS, poster, buffering), script weight and splitting, third parties,
   loading marks (LCP, INP, CLS), offline and slow lines, error and
   health pages, search and share data. Then OUR standard for a client's
   site: each setting, its value, the reason, the file it goes in for
   each kind of host, and how it is checked. What code can tell joins the
   site check before delivery with a test that fails. A heavy 3D or film
   page must still pass: say how. Security headers belong to page 6: agree
   one table with its worker's branch, never two values.
9. `make-hosting.md`, branch claude/w-make-hosting (5cr). THE CLIENT'S PDF.
   It exists: packages/domain-connect/src/guide*.ts, lab/w-guide-pdf/,
   docs/benchmarks/web-hosting/. Open the maker's own help pages again and
   check every step for each company held; add the ones UAE firms use and
   we lack (e& / Etisalat, du, the .ae registrars, AEserver, Hostinger,
   Microsoft 365 and Google mail kept working, and a road for "any other
   company"). Company known: only its steps. It covers domain and files,
   mail not broken, the padlock, a check that it is live, undo, and whom
   to ask. The PDF is made for one invented client on four companies,
   English and Arabic, and LOOKED AT: it is a paid product. We host no
   client site and never ask a password (4qt, 4rz). The page tells the
   seat when and how to make it, and delivery stops without it.

10. `make-motion.md`, branch claude/w-make-motion (5cp). THE ANIMATION
   TOOLS, whole: what each is for, when it is the right one, how to use it
   at the level of our cases, what it costs a phone, what goes wrong.
   Browser-native first (CSS keyframes and springs by linear(), scroll and
   view timelines, view transitions within and between pages, the Web
   Animations API, SVG path, mask and morph, canvas), then Motion (15.0.2,
   already ours, plain and React), then what earns a place: a timeline
   editor (Theatre.js), state-driven vector animation (Rive, dotLottie),
   words split into letters with Arabic kept joined, layout moves, drag and
   throw, number and list changes, sequences across several things, motion
   with 3D and with film. Each candidate: licence read at its source,
   alive, weight, seen running. What React is for and when a page needs
   none. how-to-move.md says WHAT a movement must feel like: point to it,
   never repeat or contradict it. Every recipe is recorded at 1440 and 390
   and the recording LOOKED AT frame by frame; reduced motion shown too.
   Worker 4 keeps the one list of installed libraries: agree with it.

Pages 4, 5 and 10 together answer one question of the owner's: "You are
hiring a website designer: what are all the tools he would need to design
the best website in the world?" Worker 4 ends its page with that bench as
one table: need, tool, page that teaches it; no need without a tool.

The page an agent reads names no tool it cannot run: a test checks that
every package and library named on a make- page is installed and loads.
Worker 4 writes that test.

WHERE IT GOES (5ct, over every `make-` name above): straight into its
folder of docs/briefs/w-clean-pool-shape.md, as small files of one matter,
150 lines at most, with an index.md: `3d/`, `blender/`, `pictures/`,
`motion/`, `kit/`, `security/`, `words/`, `speed/`, `hosting/`. What must
never be done goes to your report as a line for `blacklist/`, not into your
own files.

Rules: UAE only; British spelling; plain words; lines of 80 characters,
150 lines a file, never a point dropped to fit. Every figure comes from a
source you opened or a
run you made: name it in docs/verification/clean-pool/<page>-sources.md.
Every code recipe is run here and seen by you (1440 and 390 wide; Blender
renders small). Look at what you made: if it looks cheap, the recipe is
wrong. No picture or film model is called: nothing is generated now (5cm);
say on the page which advice is from the maker and which we have tried.
No GSAP, Remotion, Lenis, OGL. No new package except by page 4. No client names.

Rule 5cs: nothing enters the clean pool untried. A recipe you did not run,
a claim you could not check, is left out or marked as not in the pool yet.

Done when a fresh reader (a sub-agent given only your page and one invented
UAE business) produces a working result without asking anything; file that
result. Checks: node tools/check-lines.mjs, node tools/check-names.mjs,
node tools/clean-pool-finder.mjs check. Push there only, no pull request.
75 minutes. Report by send_message to the lead: the hash, what was tried
and seen, what is only the maker's word, what is still open.
