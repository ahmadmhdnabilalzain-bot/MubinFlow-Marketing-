# Questions (W1: real-time 3D on the web): web-developer

Answer from the pack alone. Each shows the expected answer and the file.
Questions marked (expert) go beyond what a competent senior recalls.
No task is set: these are asked as an interviewer would (`LEDGER.md` 4gs).
### Q1
Which three things must be set on a three.js GLTFLoader to read a file
compressed with Draco, KTX2 textures and meshopt, and what must run before the
first texture loads?
Expected: setDRACOLoader, setKTX2Loader and setMeshoptDecoder;
KTX2Loader.detectSupport(renderer) must run before loading.
File: frameworks/3d-three-core.md
### Q2
What does glTF say about the default metallicFactor and what do you see if you
forget to set it on a non-metal?
Expected: The default is 1.0 (full metal). A forgotten non-metal renders black
or mirror-like without an environment map.
File: frameworks/3d-gltf-pipeline.md
### Q3
Which axis is up in glTF, which way does the front face, and is the system
left or right handed?
Expected: +Y is up, the front faces +Z, and the system is right-handed.
File: frameworks/3d-gltf-pipeline.md
### Q4
In the measured test, which of Draco and meshopt gave the smaller file, which
loaded faster, and what is the rule for choosing?
Expected: Draco was smaller (31.2 KB against 63.6 KB) and meshopt loaded
faster (18 ms against 39 ms). Draco for heavy static meshes on slow links;
meshopt for animation or when time to interactive matters; never both on one
mesh.
File: frameworks/3d-gltf-pipeline.md
### Q5
Which KTX2 mode goes on base colour and which on normal and packed maps, and
what do you do when ETC1S shows blocks?
Expected: ETC1S for base colour and emissive; UASTC for normal and packed ORM
maps. Promote a prominent colour map to UASTC.
File: frameworks/3d-gltf-pipeline.md
### Q6
Where does drei's useGLTF fetch Draco decoders from by default, and how do you
change it?
Expected: From a Google CDN (gstatic). Pass a path as the second argument:
useGLTF(url, '/dec/draco/') with the decoders self-hosted.
File: frameworks/3d-r3f-patterns.md
### Q7
What does frameloop="demand" do in R3F and what must code that mutates outside
React call?
Expected: It renders only when something changes; mutations outside React
(such as controls) must call invalidate.
File: frameworks/3d-r3f-patterns.md
### Q8
How should a page test for WebGPU, and what does forceWebGL do on
WebGPURenderer?
Expected: Ask for an adapter (navigator.gpu and await requestAdapter() not
null), not just navigator.gpu. forceWebGL: true makes the renderer use its
WebGL 2 backend even where WebGPU exists.
File: frameworks/3d-engine-choice.md
### Q9
Why are Needle Engine and the Spline runtime not the default, and what is each
verdict?
Expected: Needle's licence says it is not open source and excludes commercial
projects: reject. The Spline runtime package has no licence field or file:
reject until the owner decides; prototypes only.
File: repos-w1.md
### Q10
Which tone mapping keeps product colour, and which gave a muted dish in the
test?
Expected: NeutralToneMapping for colour fidelity; AgX gave the muted, filmic
look: use it for mood, not for saffron.
File: frameworks/3d-three-core.md
### Q11
What happened when the shadow map type was set to PCFSoftShadowMap on three
0.187.0?
Expected: It logged a warning that PCFSoftShadowMap has been removed and used
PCFShadowMap instead.
File: frameworks/3d-three-core.md
### Q12
Name the four engine situations and the engine for each: content site with a
few scenes, React app with state, editor-led game-like scene, one product with
no code.
Expected: three.js; React Three Fiber with drei; Babylon.js or PlayCanvas;
model-viewer.
File: frameworks/3d-engine-choice.md
### Q13 (expert)
A 1024 by 1024 RGBA texture: how much GPU memory decoded, with mips, and
transcoded from KTX2 to an 8-bit format? Why choose KTX2 if WebP was smaller
on the wire?
Expected: 4 MiB decoded, about 5.3 MiB with mips; about 1.3 MiB transcoded.
KTX2 stays compressed in GPU memory and decodes fast, so choose it for memory
and decode, WebP for wire size, per asset.
File: frameworks/3d-gltf-pipeline.md
### Q14 (expert)
An R3F Canvas renders nothing and logs nothing. What is the likely cause and
the fix?
Expected: Its parent has zero height, so the measured size is zero and the
children never mount. Give the root a real height or position: fixed; inset:
0.
File: frameworks/3d-r3f-patterns.md
### Q15 (expert)
An RTL page shows a toolbar using inset-inline-start on the left. What caused
it in the build and what is the rule?
Expected: dir="auto" on the container resolved to LTR from English first
words, moving the logical edge. Set direction on the html element; use
dir="auto" only on text runs.
File: frameworks/3d-r3f-patterns.md
### Q16 (expert)
Why were contact shadows in the moving menu wrong with ContactShadows
frames={1}, and what are the options?
Expected: The shadow was rendered once on the first frame before the ring had
rotated. Re-key the component when the pose changes, bake the shadow in
Blender, or use it only for static objects.
File: frameworks/3d-r3f-patterns.md
### Q17 (expert)
Give the measured per-ray cost with and without a BVH on 268,800 triangles,
and the trap that made the first test find no hits.
Expected: About 3.8 ms without and 0.05 ms with three-mesh-bvh. World matrices
are identity until the first render, so call scene.updateMatrixWorld() before
raycasting.
File: frameworks/3d-camera-and-picking.md
### Q18 (expert)
Describe the adaptive resolution controller: window, thresholds, step, floor,
and what to add in production.
Expected: Average over 30 frames; step the pixel ratio down 0.25 above 24 ms,
up 0.25 below 12 ms; floor 0.5; add hysteresis (no step up twice in 10 s) and
a log. If still slow, drop post and shadows too.
File: frameworks/3d-post-and-budgets.md
### Q19 (expert)
How does a studio's scroll-driven multi-scene site avoid rendering hidden
sections, and in what order do active scenes render?
Expected: Each section has a scroll range; sections out of range skip all
their passes. Active scenes render last to first so each can sample the next
scene's texture, and a render offset prepares the next target early.
File: frameworks/3d-camera-and-picking.md
### Q20 (expert)
An InstancedMesh of 2,000 tori vanishes when the camera turns. Why, what is
the draw-call result, and the threshold rule?
Expected: It is culled as one object by its own bounding sphere; set
frustumCulled false or recompute the sphere. Measured 1,720 calls as meshes
after culling against 1 instanced. Plain meshes for ten or fewer,
InstancedMesh above ten sharing geometry.
File: frameworks/3d-post-and-budgets.md
### Q21 (expert)
Choose between onBeforeCompile, ShaderMaterial and TSL for a lit dissolve, an
unlit glow, and a WebGPU-first compute scene.
Expected: Patch a standard material for the lit dissolve; ShaderMaterial for
the unlit glow; TSL for the WebGPU-first compute scene.
File: frameworks/3d-shaders-glsl-tsl.md
### Q22 (expert)
What renderer attributes does postprocessing ask for, and when use
HalfFloatType?
Expected: powerPreference high-performance, antialias false, stencil false,
depth false on the renderer; HalfFloatType frame buffers when highlights above
1.0 matter (bloom).
File: frameworks/3d-post-and-budgets.md
### Q23 (expert)
How do you prove a model left nothing behind, and what were the counts?
Expected: Compare renderer.info.memory before loading, with the model and
after disposeTree: 3 geometries and 5 textures, then 6 and 7, then 3 and 5.
File: frameworks/3d-three-core.md
### Q24 (expert)
Write the frame-rate independent damping term for a scroll camera and say why
a fixed step fails.
Expected: eased += (target - eased) * (1 - exp(-k * dt)). A fixed per-frame
step runs twice as fast at 120 Hz as at 60 Hz.
File: frameworks/3d-camera-and-picking.md
### Q25
What does check-glb-budget.mjs fail on, and why is a default metallicFactor
only a note?
Expected: It fails on file bytes, texture bytes, triangles, draw calls,
estimated GPU bytes, an image over 2048 px, an embedded camera or lights. A
metal material and a forgotten one look identical in the file (the default is
not written), so it is a note.
File: frameworks/3d-gltf-pipeline.md
### Q26
In the menu playbook, what is the LCP element, what loads after first paint,
and what is the no-WebGL page?
Expected: A poster image of the first dish. The engine and the first model
load after first paint, the next models as neighbours become active. The no-
WebGL page is the scroll-snap list of cards with posters, same text and order
buttons.
File: playbooks/3d-menu-site.md
### Q27
In the configurator playbook, what is the single source of truth, what test
proves the price, and what makes a link reproduce a build?
Expected: One configuration object (options with codes, rules, base price). A
script comparing twenty sampled configurations with the client's price list.
The configuration serialised in the URL hash.
File: playbooks/3d-configurator-site.md
### Q28
Why export an uncompressed .glb from Blender and compress in the build?
Expected: The build is repeatable, versioned and measured; a Blender menu
choice is not.
File: frameworks/3d-gltf-pipeline.md
### Q29 (expert)
When Babylon.js or PlayCanvas over three.js, and how do the gzip sizes of the
test builds order?
Expected: Babylon.js for its inspector, node material editor, built-in physics
and GUI; PlayCanvas for a browser editor edited by non-developers. three.js
about 164 KB, WebGPU entry 222 KB, R3F with drei 361 KB, PlayCanvas 541 KB,
Babylon.js 965 KB.
File: frameworks/3d-engine-choice.md
### Q30 (expert)
What did the WebGPU run prove and not prove, and what is the rule for shipping
WebGPU?
Expected: The backend started and ran at 60 frames a second, but headless
screenshots were blank and an error was logged, so pixels were not seen; the
TSL graph was verified on the WebGL 2 backend. Ship WebGL as the default,
WebGPU only where compute is needed, with the WebGL 2 fallback, and look on a
real GPU browser first.
File: frameworks/3d-shaders-glsl-tsl.md
### Q31
How do reduced motion and RTL change a scroll-driven 3D menu?
Expected: Reduced motion: no idle spin, no easing (the camera snaps to the
progress position), reveal shows its end state. RTL: the ring direction flips
so the next dish sits on the start side; labels are HTML in two scripts; price
formatted with ar-AE and AED.
File: playbooks/3d-menu-site.md
### Q32
What limits does Blender's GPU Instances export have?
Expected: Instances must be meshes without children, all children of the same
object, sharing the same mesh data; it does not manage material variation.
File: frameworks/3d-gltf-pipeline.md
### Q33 (expert)
RoomEnvironment through PMREM or an HDR file: how do you decide, and what is
the default light set-up?
Expected: RoomEnvironment costs no download and gives neutral reflections:
default. Use an HDR (KTX2 or small .hdr, under 1 MB) only when reflections are
the point, such as car paint or glass. Default: one key light with a fitted
shadow frustum plus the environment.
File: frameworks/3d-three-core.md
### Q34
Who owns the camera on a product viewer, a story page and a mixed page?
Expected: The visitor (orbit with limits); the page (scroll rail); scroll
first, then handed to the visitor at one marked moment. One owner at a time.
File: frameworks/3d-camera-and-picking.md
### Q35 (expert)
A bakery with six near-identical pastries, a small budget and a WhatsApp order
line asks for a 3D menu. Which approach, and why not the others?
Expected: Photo menu with a short loop and WhatsApp buttons: shapes do not
sell the dishes and models cost more than they return. Not a 3D ring (no shape
variety), not model-viewer per item (six models for no gain), not video-led
only (no ordering).
File: library/w1/3d-menu-site.md
### Q36 (expert)
A workshop with a priced option list and CAD wants a configurator; a rival
site has 400 daily-changing stock items. Which route for each, and why not the
other?
Expected: The first: R3F configurator, since options are priced data and CAD
exists. The second: photographs of stock with an enquiry; a configurator needs
fixed options, which stock does not have.
File: library/w1/3d-configurator-site.md
### Q37 (expert)
Heavy static hero on a slow link, animated mascot, and two small gradient
textures: pick geometry and texture compression for each, and why not the
alternatives.
Expected: Hero: Draco (smallest bytes), not meshopt. Mascot: meshopt
(animation, fast start), not Draco. Gradients: WebP, not KTX2 (smaller on the
wire; KTX2 helps only with GPU memory and many or large maps).
File: library/w1/3d-gltf-pipeline.md
### Q38 (expert)
A glass dome over each of eight dishes is requested. Decide and justify
against the alternatives.
Expected: Refuse real transmission (about 20 times the cost, adds per object,
no see-through between them). Use a transparent physical material with
environment reflection, or bake the dome into textures; real transmission only
for one hero on a laptop tier.
File: library/w1/3d-three-core.md
### Q39 (expert)
A reveal on lit dishes, an unlit halo, and a particle simulation of a million
points: which shader route for each, and why not the others?
Expected: Patched standard material (keeps PBR light) for the reveal;
ShaderMaterial for the halo (no lighting needed); TSL on WebGPU with compute
for the particles, with a WebGL 2 fallback.
File: library/w1/3d-shaders-glsl-tsl.md
### Q40 (expert)
A long article page wants the camera tied to scroll. Which camera owner, and
why not the alternatives?
Expected: Tie only the hero to scroll and let the rest scroll normally, or
give the visitor the camera in an explore block; a scroll-owned camera on long
reading copy fights the reader.
File: library/w1/3d-camera-and-picking.md
