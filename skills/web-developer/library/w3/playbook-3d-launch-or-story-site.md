# Playbook: a 3D launch or story site (one object, or one world)

Decision rule: write the idea in one sentence that still reads with the
3D off; build the poster page first, then the scene in stages; stop
adding screens when each has no job.

Map: steps 1 to 3 idea and plan; 4 to 6 build; 7 gate; worked example.

Verified: 2026-12-13. Method files:
[recurring stacks](recurring-stacks-by-site-kind.md),
[first frame and gates](first-frame-and-gates.md),
[weight ledger](weight-ledger-from-teardowns.md); the ideas are in
[award techniques](../../frameworks/award-techniques.md).

**Trigger**: a client wants a launch microsite, a brand story or a
world-style scroll site; or a reference like the award sites is named.
**Inputs**: the object or place, the one-sentence idea, a Blender
model or the client's photographs or footage, copy in the chosen languages, the
single action (pre-order, enquiry), the date, the budget.
**Output**: the site in the `landing-page-build`, the staged ledger,
the fallback set, the QA report.

## Steps

1. **Write the idea** and the single action. Done when a stranger could
   repeat the idea and the page says it with the 3D off.
2. **Pick the kind**: one object (a launch), a place (a story), or a
   verb (a game). Done when the stack table in the method names the
   default.
3. **Plan the screens**: at most 8 for a launch, 12 for a story; each
   screen has one job and one asset. Done when a table lists screen,
   job, asset, weight.
4. **Build the poster page**: the HTML, the poster, the action, each
   chosen language. Done when it is complete and sells without script.
5. **Build the scene in stages**: stage 1 the first object or place;
   later scenes load one screen ahead; decoders self-hosted; one
   damped scroll value drives camera and type. Done when the ledger
   shows stage 1 near the 5 MB aim and no later scene fetched early.
6. **Fallbacks**: poster only for reduced motion, Save-Data, no WebGL2;
   a lighter scene or turntable for weak phones. Done when each rung
   completes the action.
7. **Gate.**

## Quality gate

- Idea sentence reads with the 3D off.
- Aims: stage 0 500 KB; stage 1 5 MB on desktop, 3 MB on a
  phone; no PNG textures; model near 1.5 MB (a starting point; the
  scene's written budget decides, measured). [judgment]
- LCP (the poster) 2.5 s or less and the scene's first-frame mark
  reported, on the phone profile [S1]; layout shift 0.1 or less.
- No gate or wait holds the content; an opening can be skipped and delays
  neither the headline nor the action.
- Reduced motion shows the end state; the action works with script off.
- Where Arabic is chosen, the Arabic page is equal, composition mirrored, no
  text in the
  canvas; server HTML holds the words.

## Worked example (fictional business)

Oud Atelier Dubai, an invented perfume house launching a limited bottle,
"Layl", 300 pieces, pre-order by WhatsApp, Arabic first.

- Idea: "One bottle, turned slowly in lamplight, until you ask for it."
  Single action: pre-order.
- Kind: one object. Screens: 6 (bottle, material, scent notes, craft,
  edition, pre-order). One glb of 1.2 MB (glass, brass, a smoked-glass
  cap) with one 1024 KTX2 set; a 90 KB poster per width.
- Stack: static HTML shell built with
  Vite, React Three Fiber on the first screen only, Motion
  for type, CSS scroll timelines for reveals (the camera is not
  scroll-driven).
- Staging: stage 0 about 350 KB; the scene loads on idle; screens 3 to 6
  use the same glb with new materials, never a second file.
- Arabic: bottle on the left, copy on the right; scent notes as HTML.
- Fallback: with reduced motion the poster of the final pose and the
  pre-order button.
- Plan only; measure at the gate.

## Failure modes

- A 41 MB scene set sent to a phone behind a counter.
- Texture PNGs; a script-only shell; an enter gate for no reason.
- Sixty-three screens with no job each.

## Choosing

- **One object, scroll-driven camera** (launch): the product is a
  physical thing with one hero angle sequence. Does not fit a service
  brand with no object; a type-led page with film or 3D made in advance wins
  there (5bb).
- **A place or world** (story): the brand's idea is a journey and the
  budget covers a modelled set. Does not fit a short deadline or a
  small budget; use scroll-scrubbed stills or video, which carry the
  story for a fraction of the weight.
- **Poster plus turntable video** instead of a live scene: the audience
  is on weak phones or in-app browsers, or the object has no options.
  Near alternative: live scene, which only pays when the visitor
  controls something.
- **No smooth-scroll library**: native scroll is read, never taken over;
  a scroll-driven camera damps its own number.
- Decide by what the visitor does: watch means video, look around
  means scene, choose means configurator (its own playbook). [judgment]

## Fits and does not fit

This playbook fits the kind of site named in its trigger; it does not fit the
neighbouring kinds in the [index](index.md). The worked example is one case, not
a template: say why its choices fit this brief and why the near alternatives
(another route, another tier) do not.
