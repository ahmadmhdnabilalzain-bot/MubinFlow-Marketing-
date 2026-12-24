# Line audit, unit 34: faults

Line numbers are those of the text as read.

- skills/motion-design/tool-canvas-svg-webgl.md, line 14.
  Said: lettering and figures only: code draws no particles, backgrounds made as
  pictures or objects. Not for: a piece built in HyperFrames, which has its
  own file (tool-hyperframes.md). Remotion is not used.
  Now: lettering and figures, plus plain colour fields, gradients, wipes and
  particles that move over a real picture and never form one. Backgrounds made
  as pictures and objects are never drawn by code. Not for: how a HyperFrames
  page is built (tool-hyperframes.md). Remotion is not used.
  Why: said code draws no particles; the settled rule lets them move over a real
  picture
- skills/motion-design/tool-canvas-svg-webgl.md, line 20.
  Said: **Code draws lettering only.** The particle and background snippets
  below show the method; never use them for a client's picture.
  Now: **No picture is drawn by code.** The particle and background snippets
  below show the method: particles only over a real picture, and the
  background only as a plain gradient, never a scene.
  Why: same
- skills/motion-design/tool-canvas-svg-webgl.md, line 262.
  Said: - Canvas 2D, SVG or WebGL: SVG for a few shapes that need crisp edges,
  masks and path draws; Canvas 2D for hundreds of particles or a procedural
  texture; WebGL with GLSL for a full-frame background, a displacement or a
  shader transition.
  Now: - Canvas 2D, SVG or WebGL: SVG for lettering and bars that need crisp
  edges, masks and path draws; Canvas 2D for particles over a real picture;
  WebGL with GLSL for a plain gradient field, a displacement of a real picture
  or a shader transition.
  Why: offered procedural textures and code-made backgrounds, which no picture
  rule allows
- skills/motion-design/tool-canvas-svg-webgl.md, line 270.
  Said: models, lights or hundreds of sprites.
  Now: lights on 3D lettering or hundreds of particles.
  Why: offered a scene of sprites and models drawn by code
- skills/motion-design/tool-canvas-svg-webgl.md, line 275.
  Said: - Shader background or video loop: a shader stays sharp at any size and
  weighs a few kilobytes; a video loop of the same look is simpler to
  guarantee on old phones. Choose the shader when the audience is on recent
  devices and the look is abstract.
  Now: - Shader gradient or video loop: a shader stays sharp at any size and
  weighs a few kilobytes; a video loop of the same look is simpler to
  guarantee on old phones. Code may make only the plain gradient; an abstract
  picture is generated or supplied.
  Why: let an abstract background picture be drawn by code
- skills/motion-design/tool-hyperframes.md, line 120.
  Said: - The root has `data-composition-id`, `data-duration` and the size; the
  timeline is registered under the same id as `window.__timelines`.
  Now: - The root has `data-composition-id`, `data-duration` and the size; the
  anime.js timeline is pushed on `window.__hfAnime`, as in the skeleton.
  Why: told agents to register under __timelines, the skeleton uses __hfAnime
- skills/motion-design/tool-hyperframes.md, line 291.
  Said: for particles and paths; no library that reads the real clock.
  Now: for paths and for particles over a real picture; no library that reads
  the real clock.
  Why: particles may only move over a real picture
- skills/motion-design/tool-motion-libraries.md, line 56.
  Said: <canvas id="th" width="1080" height="480"></canvas> <script
  type="module">
  Now: <canvas id="th" width="1080" height="480"></canvas> <script
  type="importmap">{"imports": {"three": "./lib/three.module.js",
  "three/addons/": "./lib/addons/"}}</script> <script type="module">
  Why: the loader import had no import map, so it could not resolve
- skills/motion-design/tool-motion-libraries.md, line 53.
  Said: imports the second by relative path) and load as a module:
  Now: imports the second by relative path), and any add-on from `examples/jsm/`
  into `lib/addons/`, and load as a module:
  Why: the add-on was never vendored
- skills/motion-design/tool-remotion.md, line 282.
  Said: - Remotion against HyperFrames: Remotion fits a series of videos from
  typed props (forty property listings, a report per client), where React
  components and tests pay back. HyperFrames fits one-off pieces written as
  HTML and CSS, and any time the licence is not settled.
  Now: - HyperFrames, never Remotion, for client work: a series from typed data
  (forty property listings, a report per client) goes through HyperFrames
  batch rows.
  Why: offered Remotion for client series after saying it is never used
- skills/motion-design/tool-remotion.md, line 294.
  Said: - Full render against `--frames`: render the key frames first; run the
  full render only after they pass the checks below.
  Now: - Full render against `--frames`, in a study: render the key frames
  first; run the full render only after they pass the checks below.
  Why: read as advice for client renders
- skills/motion-design/toolbox.md, line 139.
  Said: frame-pure; no licence. No particles or backgrounds (lettering only).
  Now: frame-pure; no licence. Particles only over a real picture; no background
  picture (plain gradients and wipes are layout).
  Why: said no particles; the settled rule lets them move over a real picture
- skills/motion-design/toolbox.md, line 266.
  Said: - A background or particles: not drawn by code; generate or supply them.
  Now: - A background picture: generated or supplied, never drawn by code; code
  may move particles over a real picture, never form one.
  Why: same
- skills/motion-design/toolbox.md, line 213.
  Said: 10. **Shader backgrounds and transitions**: raw WebGL (own shaders only:
  LYGIA is not free for commercial use [S66]).
  Now: 10. **Shader gradients, wipes and transitions**: raw WebGL (own shaders
  only: LYGIA is not free for commercial use [S66]).
  Why: shader backgrounds are pictures drawn by code
- skills/motion-design/toolbox.md, line 243.
  Said: - A piece that must look real and has no real material: build it, and
  judge it beside its references (light, weight, blur, depth); say what is
  missing (code-or-generation.md) if it falls short.
  Now: - A piece that must look real and has no real material: generate the
  picture (never draw it in code), and judge it beside its references (light,
  weight, blur, depth); say what is missing (code-or-generation.md) if it
  falls short.
  Why: told the agent to build a real-looking picture in code
- skills/motion-design/toolbox.md, line 174.
  Said: of field and motion blur is the job of Blender, proved by another unit.
  Do not install it from here; read that guide first. Not proved here.
  Now: of field and motion blur is the job of Blender: read the
  [blender](../blender/SKILL.md) pack. Not proved here.
  Why: pointed at an unnamed guide
- skills/motion-design/toolbox.md, line 172.
  Said: ### Blender: see the studio's 3D guide
  Now: ### Blender: see the blender pack
  Why: unnamed guide
- skills/motion-design/toolbox.md, line 210.
  Said: 7. **3D**: three inside HyperFrames (proved); Blender per the 3D guide.
  Now: 7. **3D**: three inside HyperFrames (proved); Blender per its pack.
  Why: unnamed guide
- skills/motion-design/vertical-composition.md, line 11.
  Said: **Code draws lettering only**: floors, shadows and shapes named here
  come from a photograph, footage, generation or a supplied file.
  Now: **Code draws lettering only**, plus plain colour fields, gradients and
  wipes as layout. Floors, shadows and shapes that picture a thing come from a
  photograph, footage, generation or a supplied file.
  Why: barred the plain gradients and colour fields that may be code
- skills/motion-design/vertical-composition.md, line 100.
  Said: A profile grid shows the centre 1:1 of the frame (y 420 to 1500 on 1080
  x 1920; sizes in platform-specs). If the piece can appear in a grid,
  Now: A profile grid crops the frame: 3:4 or 4:5 in some grids (film-editor
  cover frame), a square in others. This pack keeps the stricter centre 1:1 (y
  420 to 1500 on 1080 x 1920) [judgment]. If the piece can appear in a grid,
  Why: stated every grid shows a square and pointed at sizes platform-specs does
  not hold
- skills/motion-design/type-led-pieces.md, line 22.
  Said: reads. The case's hook was 5.2 to 5.7 per cent and read as a caption.
  Now: reads. In the case ([vertical-composition.md](vertical-composition.md)) a
  hook at 5.2 to 5.7 per cent read as a caption.
  Why: referred to a case the file never names
- skills/motion-design/worked-decisions-2.md, line 76.
  Said: for the next shoot ([keying-and-roto.md](keying-and-roto.md)).
  Now: for the client's next take ([keying-and-roto.md](keying-and-roto.md)).
  Why: spoke of our next shoot; we sell none
- skills/motion-design/worked-decisions-2.md, line 98.
  Said: ([device-frames.md](device-frames.md)). Content is rebuilt screens with
  demo data; no booking or patient detail is visible.
  Now: ([device-frames.md](device-frames.md)). Content is the client's own
  capture from a demo account; no booking or patient detail is visible.
  Why: rebuilt app screens, against 5bd
- skills/motion-design/transparency-and-delivery.md, line 46.
  Said: ## Producing alpha in a code renderer
  Now: ## Producing alpha in a code renderer In HyperFrames, the product's
  renderer: `--format webm` or `mov` with a transparent page
  ([tool-hyperframes.md](tool-hyperframes.md)). The codec and profile flags
  below are Remotion's, read for study only.
  Why: gave only Remotion's flags, a tool that is never used
- skills/operations-manager/examples/change-price-sharjah.md, line 52.
  Said: The price of the order is the owner's AED 19,000 (AED 14,000 for the
  out-of-scope hours and AED 5,000 for the over-volume hours), as a new order
  for the account manager to carry to the client, paid first, with no
  discount. The AED 6,890 of cost is the contrast: what the agency carried
  with no order. It never sets the price. Without the owner's price there is
  no order: "no price: the owner sets it". Hold any new out-of-scope request
  until the order is signed.
  Now: While pricing is parked the account manager gets the hours and the AED
  6,890 of cost only; no price goes to the client, and the AED 19,000 above
  only shows how the script runs. The cost is what the agency carried with no
  order. Hold any new out-of-scope request until a new order is paid.
  Why: parked price example still told the account manager to carry a price to
  the client, against 4qq and 4qy
- skills/operations-manager/examples/margin-memo-ajman.md, line 9.
  Said: **Case.** Noor Fit-Out, an Ajman interiors brand, adds a monthly
  Now: **Case.** Sadaf Interiors, an Ajman interiors brand, adds a monthly
  Why: case named Noor Fit-Out while the table and order limit name Sadaf
  Interiors
- skills/operations-manager/examples/margin-memo-ajman.md, line 11.
  Said: 14 a month. Sadaf Interiors, the agency's client for the line, caps any
  single order
  Now: 14 a month. Sadaf caps any single order
  Why: same client named twice after the mend
- skills/operations-manager/frameworks/agency-financials.md, line 10.
  Said: Operations does not set prices or test lines: a price is the Costing
  Analyst's the owner's fixed price
  Now: Operations does not set prices or test lines: a price is the owner's
  fixed price
  Why: garbled sentence gave the price both to the Costing Analyst and to the
  owner
- skills/operations-manager/frameworks/agency-financials.md, line 36.
  Said: `artifact_read`. A delivery plan and a burn measure; price is the the
  owner's fixed price (4ml).
  Now: `artifact_read`. A delivery plan and a burn measure; price is the owner's
  fixed price (4ml).
  Why: doubled word
- skills/operations-manager/frameworks/agency-financials.md, line 67.
  Said: Managing Director; a price changes only by a new sheet.
  Now: Managing Director; no price is changed by it (every price comes from the
  set price list, 4qy).
  Why: said a price changes by a new cost sheet, against 4qy
- skills/operations-manager/frameworks/agency-financials.md, line 108.
  Said: then workflow waste, then price at renewal.
  Now: then workflow waste, then a note to the owner that the price does not
  cover the work (only the owner sets prices, 4qy).
  Why: offered price at renewal as an operations lever, against 4qy
- skills/operations-manager/frameworks/agency-financials.md, line 232.
  Said: Standard rate 250, loaded rate 130, overhead 52,000.
  Now: Standard rate 250, loaded rate 130, overhead 48,000.
  Why: worked month gave overhead 52,000 but every net figure uses 48,000
- skills/operations-manager/frameworks/resource-models.md, line 11.
  Said: - **Freelancer or contractor:** a peak, a specialist skill (video,
  Arabic copy, illustration, development),
  Now: - **Freelancer or contractor:** a peak, a specialist skill (video,
  illustration, development),
  Why: sent Arabic copy to a freelancer; the agents own Arabic
- skills/operations-manager/frameworks/resource-models.md, line 44.
  Said: 1. Is the output reversible before a client sees it? If no, a person
  approves.
  Now: 1. Is the output reversible before a client sees it? If no, it waits for
  an agent sign-off and, where public, the client's release.
  Why: made a person of ours the gate (4qp; agent sign-off or code)
- skills/operations-manager/frameworks/resource-models.md, line 50.
  Said: 5. Does it need cultural nuance, Arabic idiom or local judgement? If
  yes, a person, with an agent for first draft only.
  Now: 5. Does it need Arabic idiom or local judgement? If yes, send it through
  the Arabic gate and the Arabic editor; no step waits for a person.
  Why: sent Arabic and local judgement to a person; no step waits for one
- skills/operations-manager/frameworks/corporate-admin-calendar.md, line 133.
  Said: On 2 January 2027 the agent lists: the VAT return for the quarter ended
  31 December, due 28 January;
  Now: On 2 January 2027 the agent lists: the VAT return for the quarter ended
  31 December, due 28 January (only once registered);
  Why: worked example filed a VAT return although the agency is not registered
- skills/operations-manager/library/g12/uae-hr-admin.md, line 53.
  Said: returns and payments, corporate tax return nine months after period end
  (UAE tax), economic substance and ultimate-beneficial-owner filings where
  they apply to the licence,
  Now: returns and payments (once registered), corporate tax return nine months
  after period end (UAE tax), ultimate-beneficial-owner filings where they
  apply to the licence,
  Why: listed economic substance filings, cancelled for financial years from
  2023 (Cabinet Decision 98 of 2024)
- skills/operations-manager/library/g12/g12-example-restore.md, line 21.
  Said: ## The same log 13 weeks later with no new drill
  Now: ## The same log 13 weeks after the last drill
  Why: heading dated the case from the log when the dates count from the last
  drill
- skills/operations-manager/library/g12/ai-run-observability.md, line 57.
  Said: - Plain structured logs: fit one or two agents. Why not later: no cost
  views or search.
  Now: - Plain structured logs: fit one or two agents. Why not beyond that: no
  cost views or search.
  Why: garbled reason read as a timing
- skills/operations-manager/library/l5/l5-example-spc.md, line 28.
  Said: adds a cover line to the rota. The next three weeks stay inside.
  Now: adds a cover line to the rota. The next two weeks stay inside.
  Why: claimed three more weeks when the data holds two after week five
- skills/operations-manager/library/m4/workflow-open-source.md, line 89.
  Said: - Activepieces fits an agency that wants a free community build it may
  run for clients, many ready pieces and a sandboxed code step.
  Now: - Activepieces fits an agency that wants a free community build under MIT
  for its own flows, many ready pieces and a sandboxed code step.
  Why: offered running it for clients; a client automation service is not sold
