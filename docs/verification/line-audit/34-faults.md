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
- skills/operations-manager/playbooks/capacity-planning.md, line 116.
  Said: Added work for a client is priced by a the owner's fixed price (4ml); no
  discount.
  Now: Added work for a client is priced at the owner's fixed price (4ml); no
  discount.
  Why: garbled words about who sets the price
- skills/operations-manager/playbooks/confirm-resources.md, line 124.
  Said: The price is the formula and is not renegotiated (4ch); the Managing
  Director settles whether to take the client.
  Now: The price is the set price (4qy) and is not renegotiated; the Managing
  Director settles whether to take the client.
  Why: said the price is a formula; it comes from the set price list
- skills/operations-manager/playbooks/cost-per-piece-and-messages.md, line 29.
  Said: The managing director uses this figure for pricing; hand it over, do not
  price.
  Now: The figure may be read when the owner sets prices (4qq); hand it over, do
  not price.
  Why: said the managing director prices from this figure; pricing is parked and
  the owner's
- skills/operations-manager/playbooks/incident-response.md, line 26.
  Said: Level 4 means a phone call to the Managing Director at any hour, as in
  step 4 below.
  Now: Level 4 means telling the Managing Director at once, at any hour, as in
  step 4 below.
  Why: required a phone call to the Managing Director, an agent; no calls
- skills/operations-manager/playbooks/client-service-levels.md, line 137.
  Said: - A tier 1 promise outside service hours exists only with a named
  on-call rota: a primary and a secondary, a phone number each, and paging
  response times agreed in advance (typically minutes for a user-facing
  system) [S89].
  Now: - A tier 1 promise outside service hours exists only with a named on-call
  rota: a primary and a secondary who get the app alert and email, and paging
  response times agreed in advance (typically minutes for a user-facing
  system) [S89].
  Why: on-call rota relied on phone numbers; nobody phones
- skills/operations-manager/playbooks/reviews-in-the-room.md, line 10.
  Said: A person presents: the Managing Director for the agency's own or board
  review; a client gets the written report (operations supplies the delivery
  and service-level section); an agency director for a staff or supplier
  meeting.
  Now: Only the owner presents, at meetings the owner holds; a client gets the
  written report (operations supplies the delivery and service-level section).
  Why: had the Managing Director (an agent) and an agency director present as
  people
- skills/operations-manager/playbooks/reviews-in-the-room.md, line 19.
  Said: **Trigger:** the quarterly review is due; the Managing Director or a
  client asks for a meeting;
  Now: **Trigger:** the quarterly review is due; the owner asks for a meeting,
  or a client asks for a review (answered in writing);
  Why: offered client meetings we do not hold
- skills/operations-manager/playbooks/reviews-in-the-room.md, line 63.
  Said: 7. **Hand the pack** to the presenter 48 hours before, with a call to
  walk through it.
  Now: 7. **Hand the pack** to the presenter 48 hours before, with a short note
  on how to read it.
  Why: planned a walk-through call
- skills/operations-manager/playbooks/reviews-in-the-room.md, line 134.
  Said: The agency director will present at Thursday's meeting. The agent's
  pack:
  Now: The owner will take it at Thursday's review. The agent's pack:
  Why: an agency director presenting does not exist
- skills/operations-manager/playbooks/ops-review.md, line 81.
  Said: **Effort:** two to four hours of agent time and one hour of a person's
  reading.
  Now: **Effort:** two to four hours of agent time and one hour of the Managing
  Director's reading.
  Why: said a person reads the review; the Managing Director agent does
- skills/operations-manager/playbooks/quality-system.md, line 79.
  Said: - Repeated error from one person: coach privately; a process fix will
  not help.
  Now: - Repeated error from one person: check the process first (step 2), then
  coach privately.
  Why: said a process fix will not help, against the blameless rule in the same
  file
- skills/operations-manager/playbooks/usage-recording.md, line 32.
  Said: such a call at its estimate until a person resolves it.
  Now: such a call at its estimate until it is settled (step 3).
  Why: said a person settles unknown costs
- skills/operations-manager/playbooks/scope-and-new-orders.md, line 166.
  Said: creator network or one shooter, the day it fails, and the
  Now: creator network or one freelancer, the day it fails, and the
  Why: named a shooter as a supplier line; no shoots are sold
- skills/operations-manager/playbooks/scope-and-new-orders.md, line 220.
  Said: - Never grant a discount to settle it; trade scope or term by a new
  sheet (4ch).
  Now: - Never grant a discount to settle it; more scope is a new order the
  client places and pays first (4qy).
  Why: offered a new price sheet traded by hand
- skills/operations-manager/playbooks/watch-rules.md, line 87.
  Said: monthly model budget uses 70): pages a named on-call phone, the primary,
  with a secondary if there is no acknowledgement in 5 minutes for a spend
  alert [S89].
  Now: monthly model budget uses 70): pages a named primary by app alert and
  email, with a secondary if there is no acknowledgement in 5 minutes for a
  spend alert [S89].
  Why: paged an on-call phone; nobody phones
- skills/operations-manager/playbooks/watch-rules.md, line 97.
  Said: For each rota, name the primary and secondary, their phone numbers and
  the hours covered,
  Now: For each rota, name the primary and secondary, how the alert reaches them
  and the hours covered,
  Why: rota kept phone numbers
- skills/operations-manager/frameworks/ai-agent-operations.md, line 127.
  Said: - Alerts at 70 per cent go to a named on-call phone, not a shared
  Now: - Alerts at 70 per cent go to a named on-call agent by app alert and
  email, not a shared
  Why: sent budget alerts to a phone
- skills/operations-manager/playbooks/vendors-freelancers.md, line 49.
  Said: verify any change of bank details by a call-back.
  Now: verify any change of bank details through a channel already on file,
  never the one the request came by.
  Why: required a call-back; we make no calls
- skills/operations-manager/playbooks/vendors-freelancers.md, line 78.
  Said: - Payment fraud by changed bank details: call-back verification.
  Now: - Payment fraud by changed bank details: verify on a channel already on
  file, never the one that asked.
  Why: required a call-back; we make no calls
- skills/operations-manager/playbooks/website-launch-signoff.md, line 92.
  Said: - Launching on a Thursday evening with nobody watching the weekend.
  Now: - Launching on a Friday afternoon with nobody watching the weekend.
  Why: old Friday-Saturday weekend; the UAE weekend is Saturday and Sunday
- skills/operations-manager/uae.md, line 68.
  Said: vendor's legal name and a call-back verification of any change of bank
  details (a standard fraud route) [judgment].
  Now: vendor's legal name, and verify any change of bank details on a channel
  already on file, never the one that asked (a standard fraud route)
  [judgment].
  Why: required a call-back; we make no calls
- skills/out-of-home/SKILL.md, line 11.
  Said: playbook for delivering a film to a screen network. Load when
  Now: playbook for delivering a film to a screen network. Advice only: outdoor
  adverts are not a service we sell. Load when
  Why: description offered outdoor delivery as if sold
- skills/out-of-home/SKILL.md, line 19.
  Said: moving. It holds the craft and the file rules. It does not hold buying
  Now: moving. Advice only: outdoor adverts are not on our list of services
  (4vi); an outdoor size may be shown inside an identity order. It holds the
  craft and the file rules. It does not hold buying
  Why: offered outdoor work as if sold; we advise only
- skills/out-of-home/SKILL.md, line 20.
  Said: routes, rates or proof of play (see the `uae-media-buying` pack, when
  merged)
  Now: routes, rates or proof of play (see the `uae-media-buying` pack)
  Why: said the media buying pack was still to be merged
- skills/out-of-home/film-delivery-playbook.md, line 5.
  Said: Playbook for the film editor and graphic designer.
  Now: Playbook for the film editor and graphic designer. Advice only: outdoor
  adverts are not a service we sell (4vi).
  Why: playbook read as a sold delivery service
- skills/out-of-home/formats-and-networks.md, line 47.
  Said: - Network ceilings vary widely: one Swedish list shows
  Now: - Network ceilings vary widely: one non-UAE list shows
  Why: named another country's market
- skills/out-of-home/refresh-and-gaps.md, line 56.
  Said: - A figure older than a year: re-read the source before using it.
  Now: - A figure older than 90 days: re-read the source before using it.
  Why: said a year here and 90 days at the top of the same file
- skills/out-of-home/static-and-print-files.md, line 17.
  Said: designer's print framework holds the sourced bands. Ask the printer
  Now: designer's [print framework](../graphic-designer/frameworks/print.md)
  holds the sourced bands. Ask the printer
  Why: pointed to the print bands with no link
- skills/out-of-home/static-and-print-files.md, line 17.
  Said: designer's [print framework](../graphic-designer/frameworks/print.md)
  Now: designer's print framework (the graphic-designer pack's print file)
  Why: linked outside the pack
- skills/motion-design/worked-decisions.md line 22: said: "minus 2 (f4 and
  f7). Rest at f16 and f19."; now: "minus 3 (f3 and f6). Rest at f15 and
  f18."; why: README: words enter 0.1 to 0.2 s before the spoken word, never
  after.
- skills/motion-design/worked-decisions.md line 26: said: "(in at frame 4 + 18
  = 22) is still moving at frame 49,"; now: "(in at frame 3 + 18 = 21) is
  still moving at frame 48,"; why: README: words enter 0.1 to 0.2 s before the
  spoken word, never after.
- skills/motion-design/worked-decisions.md line 27: said: "not at frame 19
  [S2]."; now: "not at frame 18 [S2]."; why: README: words enter 0.1 to 0.2 s
  before the spoken word, never after.
- skills/operations-manager/playbooks/website-launch-signoff.md
  line 71. Said: name our watchers for the first week.
  Now: notes for the client's people.
  Why: LEDGER rule in org/settled: after delivery we hold no access and keep
  no watch on a client website.
- skills/operations-manager/playbooks/website-launch-signoff.md
  line 78. Said: fixes go under the maintenance mandate.
  Now: no fixes after delivery.
  Why: LEDGER rule in org/settled: after delivery we hold no access and keep
  no watch on a client website.
- skills/operations-manager/checklists/signoff-website-launch.md
  line 35. Said: watch plan with our names; 28-day review.
  Now: notes for the client only.
  Why: LEDGER rule in org/settled: after delivery we hold no access and keep
  no watch on a client website.
- `skills/operations-manager/examples/change-price-sharjah.md`:
  'no new orders', against new orders paid first (4qs); 4qy bars change
  orders. Mended.
- `skills/operations-manager/frameworks/utilisation-queues.md`:
  step 4 named 'hire' as a decision; the agency hires nobody. Now add runs.
- `skills/operations-manager/templates/resource-confirmation.md`:
  open items listed 'hire' as a decision; now more agent runs.
- `skills/operations-manager/SKILL.md`:
  line 77 listed hires among actions prepared for release; removed
- `skills/operations-manager/SKILL.md`:
  line 73 did not say a new paid tool needs the owner; said now
- `skills/operations-manager/frameworks/agency-financials.md`:
  line 74 read 'and excluding media', garbled; 'and' removed
- `skills/operations-manager/frameworks/auto-adjust-ladder.md`:
  line 63 let a person release tool purchases without saying a new paid one
  needs the owner; said now
- `skills/operations-manager/frameworks/utilisation-queues.md`:
  line 86 named hire as a decision; now add runs
- `skills/operations-manager/library/g12/procure-to-pay.md`:
  lines 15-23 let agents approve any purchase by size; now a new paid tool,
  plan or service needs the owner (4gi)
- `skills/operations-manager/playbooks/hiring-onboarding.md`:
  lines 12-19 said the Managing Director settles a hire for sustained load;
  now the agency hires nobody for order work and any hire is the owner's
- `skills/operations-manager/playbooks/hiring-onboarding.md`:
  line 30 said the Managing Director decides every hire; now the owner does
- `skills/operations-manager/playbooks/hiring-onboarding.md`:
  line 152 said the same in the worked example; now the owner
- `skills/operations-manager/templates/resource-confirmation.md`:
  line 57 listed hire as a decision; now more agent runs

## gates-reach single-line mends

- skills/operations-manager/examples/capacity-bias-abu-dhabi.md
- skills/operations-manager/examples/kappa-dubai-agency.md
- skills/operations-manager/examples/replay-dubai-clinic.md
- skills/operations-manager/examples/signoff-draw-video.md
- skills/operations-manager/library/g12/restore-and-recovery-drill.md
- skills/operations-manager/library/l5/spc.md
- skills/operations-manager/library/m4/m4-example-backup-status.md
- skills/operations-manager/SKILL.md line 5: said: "agency run by people and AI
  agents"; now: "run by AI agents"; why: we hire nobody.
- skills/operations-manager/playbooks/team-leadership.md line 10: said: "our
  reports may be people, HR acts"; now: "agents only; staff matters are advice
  for a client"; why: we hire nobody.
- skills/operations-manager/frameworks/ai-agent-operations.md
  line 195. Said: a maintenance mandate is a standing limit.
  Now: the example is gone.
  Why: after delivery we hold no access and offer no maintenance
  mandate.
- skills/operations-manager/playbooks/sign-off-gates.md
  line 23. Said: a mandate covers our fixes on the client site.
  Now: the client makes them.
  Why: after delivery we hold no access and offer no maintenance
  mandate.
- `skills/performance-lead/SKILL.md` line 76: said "Unacted in 1 hour of
  working time:"; now "Unacted in 1 hour:"; agents work at any hour.
- `skills/performance-lead/SKILL.md` line 179: said "[vendor
  meetings](playbooks/platform-negotiation-brief.md): to brief;"; now "[vendor
  questions](playbooks/platform-negotiation-brief.md): to brief;"; nobody of
  ours meets a vendor.
- `skills/performance-lead/checklists/agency-vendor-contract.md` line 19: said
  "an agency-owned account is a fault to flag, with the agency as an admin so
  an exit is clean [judgment]."; now "an agency-owned account is a fault to
  flag; our access is by Connect, so an exit is clean [judgment]."; 4gm Connect
  only, no invite or settings asked of the client.
- `skills/performance-lead/checklists/agency-vendor-contract.md` line 22: said
  "languages (Arabic and English),"; now "languages (as the client chose
  them),"; 5bf the client chooses the language.
- `skills/performance-lead/checklists/launch-readiness.md` line 40: said
  "Two-factor sign-in is on for every admin; roles are least privilege; the
  domain is verified."; now "Roles are least privilege; two-factor sign-in is
  advised, never a blocker; the domain is verified, or the reason it is not is
  written."; 4gm advise, never a condition.
- `skills/performance-lead/checklists/review-recommendation.md` line 37: said
  "No lifecycle action sends to a list without consent on record."; now "No
  lifecycle action is a send by us: a send is the client's own, and only with
  consent on record."; 4uf we send no campaign.
- `skills/performance-lead/checklists/sign-assessments.md` line 72: said "The
  first lifecycle stage to build is named, and why it comes first for this
  client."; now "The first lifecycle stage for the client's own team to build
  is named, and why it comes first for this client."; 4uf we send no campaign.
- `skills/out-of-home/SKILL.md` line 12: said "Load when designing, writing,
  cutting or checking creative"; now "Load when advising on or checking
  creative"; 4vi outdoor and offline media are advice only.
- `skills/out-of-home/SKILL.md` line 34: said "3. Design to the glance rules,
  then deliver by the playbook."; now "3. Advise by the glance rules; sending
  files and booking are the client's own steps, and the playbook is advice to
  them."; 4vi outdoor and offline media are advice only.
- `skills/out-of-home/SKILL.md` line 43: said "in two languages at most
  [S16][S17]."; now "in two languages to a face at most [S16][S17]; a third
  chosen language gets its own face [judgment]."; no language is dropped.
- `skills/out-of-home/approvals-and-permits.md` line 51: said "## The approval
  path (use as the plan)"; now "## The approval path (use as the plan) These
  are the client's own steps, given as advice; we submit nothing."; 4vi outdoor
  and offline media are advice only.
- `skills/out-of-home/film-delivery-playbook.md` line 6: said "adverts are not
  a service we sell (4vi)."; now "adverts are not a service we sell (4vi): the
  steps are advice to the client or their supplier, and we send nothing to an
  owner."; 4vi outdoor and offline media are advice only.
- `skills/out-of-home/led-wall-test-card.md` line 43: said "## Run it"; now "##
  Run it The client's supplier runs this; we give it as advice and book
  nothing."; 4vi outdoor and offline media are advice only.
- `skills/out-of-home/restricted-content-flags.md` line 60: said "Decline
  outdoor political or religious messaging in a brand job and escalate."; now
  "Do not advise outdoor political or religious messaging in a brand job: say
  why and offer a brand message instead."; a client is never turned away with a
  plain no.
- `skills/out-of-home/review-checklist.md` line 49: said "## Delivery - [ ]
  File name"; now "## Delivery (the client's own steps; advise, send nothing) -
  [ ] File name"; 4vi outdoor and offline media are advice only.
- `skills/out-of-home/worked-examples.md` line 26: said "6. Approval: submit 8
  working days before the start"; now "6. Approval: advise the client to submit
  8 working days before the start"; 4vi outdoor and offline media are advice
  only.
- `skills/performance-lead/SKILL.md` line 88: said "conflict in writing first,
  never propose or counter a fee, and pass the request to the Account
  Manager."; now "conflict in writing first, never propose or counter a fee,
  and decline kindly in the first answer; pass it to no one."; lead's ruling
  (e): results bonus declined kindly at once, passed to no one.
- `skills/performance-lead/SKILL.md` line 75: said "send one urgent `stop-rule`
  `escalate` to the owner; nothing else is owed. Unacted in 1 hour: tell the
  Managing Director"; now "send one urgent `stop-rule` `escalate` to the
  Managing Director; tell the client in plain words. Only money or law reaches
  the owner. Unacted in 1 hour: tell the Managing Director again"; lead's
  ruling (f): stop-loss goes to the managing-director seat.
- `skills/performance-lead/SKILL.md` line 76: said "tell the client in plain
  words."; now "the Account Manager tells the client in plain words."; lead's
  ruling (f): stop-loss to managing-director seat; client told plainly.
- `skills/performance-lead/checklists/agency-vendor-contract.md` line 30: said
  "a client's performance-fee request goes to the account manager unchanged";
  now "a client's performance-fee request is declined kindly in the first
  answer"; lead's ruling (e): results bonus declined kindly at once, passed to
  no one.
- `skills/out-of-home/landscape-and-owners.md` line 28: said "The PDF was not
  readable; its creative clauses are [unverified]."; now "Its language, motion
  and brightness clauses were read on 2026-12-14 ([bilingual
  lockups](bilingual-lockups.md), [loops and motion](loops-and-motion.md)).";
  lead's ruling on clash 6: the newer dated read of the manual [S14500].
- `skills/out-of-home/refresh-and-gaps.md` line 16: said "## Known gaps on
  2026-12-10"; now "## Known gaps on 2026-12-14"; lead's ruling on clash 6: the
  newer dated read of the manual [S14500].
- `skills/out-of-home/refresh-and-gaps.md` line 21: said "2. The Dubai
  Out-of-Home Advertising Manual (RTA) PDF and its Administrative Resolution
  No. 180 of 2025 were not readable."; now "2. Administrative Resolution No.
  180 of 2025 was not readable. The Dubai manual itself was read on 2026-12-14
  ([loops and motion](loops-and-motion.md))."; lead's ruling on clash 6: the
  newer dated read of the manual [S14500].
- `skills/out-of-home/refresh-and-gaps.md` line 29: said "5. Roadside motion,
  brightness and dwell rules for the UAE: no figure found. Ask the owner for
  its limits; quote no foreign code."; now "5. Roadside motion, brightness and
  dwell figures: Dubai's are in [loops and motion](loops-and-motion.md) and
  [type and contrast](type-and-contrast.md); none read for the other emirates.
  Ask the owner; quote no foreign code."; lead's ruling on clash 6: the newer
  dated read of the manual [S14500].
- `skills/out-of-home/refresh-and-gaps.md` line 43: said "3. Where a trade site
  blocks reading, try the render route of `packages/web-read` once; if still
  blocked, ask the client for the page and never work around the block."; now
  "3. Where a site blocks automated reading, leave it and try no other road to
  it; ask the client for the page."; w-rule-order C: a site that refuses robots
  is left alone.
