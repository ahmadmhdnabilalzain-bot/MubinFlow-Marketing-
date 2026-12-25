# Questions: compositing, depth unit D35

Technical questions with keys (4gs); a third are selection questions.

### CD201 (core)
What does `NatronRenderer -w MyWriter /disk/seq###.exr 1-100 project.ntp` do?

Expected answer: Renders the Write node MyWriter to numbered EXR frames 1 to
100 with no window; `###` is the frame pad. File:
`library/h5/tools-natron.md`.

### CD202 (expert)
A project has three Write nodes and you run the renderer with no `-w`. What
happens, and what do you do?

Expected answer: It renders every Write node. Say which writers the project
holds before the run, or name the one you want. File:
`library/h5/tools-natron.md`.

### CD203 (selection)
Brief: 40 shots, one graph, a server, no Nuke seat, 2D only. Which tool and why?

Expected answer: Natron by command line; free and scriptable. Not Fusion free
(no command-line batch, judgment) and not a desk tool one shot at a time. File:
`library/h5/tools-natron.md`.

### CD204 (expert)
Which ProRes keeps alpha out of Natron's WriteFFmpeg, and which DNx does not?

Expected answer: ProRes 4444 keeps alpha; DNxHR cannot encode alpha. All ProRes
profiles are 10-bit and intra-frame. File: `library/h5/tools-natron.md`.

### CD205 (selection)
Brief: a studio will open your graph in Nuke. Natron or Nuke, and why?

Expected answer: Nuke from the start; a Natron graph does not convert, so send
frames and a list of nodes instead. File: `library/h5/tools-natron.md`.

### CD206 (expert)
After reading a Blender EXR in Natron an edge shows a dark rim on mid-grey.
First check?

Expected answer: The file's premultiplication state (File Premult) and the
colour space; a wrong state gives the rim. File: `library/h5/tools-natron.md`.

### CD207 (core)
Natron nodes were not run here. How do you tag its settings in a pass?

Expected answer: [unverified] until a desk has run them. File:
`library/h5/tools-natron.md`.

### CD208 (core)
When does a phone-screen replacement need a plane track, not a 3D solve?

Expected answer: When the phone moves with the hand; the solve needs the
camera to move through a static scene. File:
`library/h5/nakhil-screen-and-solve.md`.

### CD209 (expert)
A solve passes RMS but a test cube slides on the worst stretch. Action?

Expected answer: Drop to cards or a plane track and say so in the pass; never
ship a solve you had to excuse. File: `library/h5/nakhil-screen-and-solve.md`.

### CD210 (selection)
Brief: handheld phone, slow arc, a 3D title on a table. Route?

Expected answer: Solve the camera (parallax from the arc), plane track for the
screen, smooth the corners. Not a flat pasted screen, not a generated screen.
File: `library/h5/nakhil-screen-and-solve.md`.

### CD211 (core)
What decides cards against a solved scene for a marina extension?

Expected answer: The pan in degrees: under about 15, cards; over it with
parallax, a solved scene. File: `library/h5/marsa-sky-and-extension.md`.

### CD212 (expert)
Why not loop one boat card with one sway?

Expected answer: A loop shows after about two seconds; offset the sway per
layer. File: `library/h5/marsa-sky-and-extension.md`.

### CD213 (selection)
Brief: dusty late-sun plate, client wants deep blue sky. Choice?

Expected answer: Pale blue with a warm low horizon matched to the plate's
black; a saturated sky tells the viewer the shot is false. File:
`library/h5/marsa-sky-and-extension.md`.

### CD214 (core)
What must a matte hand-in say about hard frame ranges?

Expected answer: Who held them: model or held for check, with ranges.
File: `library/h5/qamar-matte-and-clean.md`.

### CD215 (expert)
A soft cloth edge shows a rim. Fix, and what is not allowed?

Expected answer: Light wrap or edge work; no recolour, since dress is shown as
worn. File: `library/h5/qamar-matte-and-clean.md`.

### CD216 (selection)
Brief: locked camera, a passing customer, a clean 4 s plate exists. Method?

Expected answer: Patch from the clean plate, grain matched. Not temporal fill,
not generated fill. File: `library/h5/qamar-matte-and-clean.md`.

### CD217 (core)
A matte film runs on CPU until what estimate?

Expected answer: Within 300 s (frames times seconds a frame). File:
`playbooks/where-a-cut-out-runs.md`.

### CD218 (expert)
Over budget, no measured seconds a frame. What happens?

Expected answer: Refused as not found; run a three-frame test to measure, do
not guess. File: `playbooks/where-a-cut-out-runs.md`.

### CD219 (selection)
Film just over budget, 30 held frames of hard edge. Pay or not?

Expected answer: Cut the held frames or change the shot, no hand roto; pay
only if the estimate and the host's yes are in the pass. File:
`playbooks/where-a-cut-out-runs.md`.

### CD220 (core)
What must every brief to a desk name?

Expected answer: The worst frame and what passes it. File:
`playbooks/brief-the-desk.md`.

### CD221 (expert)
Why brief the hardest shot first on a list?

Expected answer: It sets the cost and the risk; easy shots then fill the
estimate. File: `playbooks/brief-the-desk.md`.

### CD222 (selection)
Brief: one shot, a desk that knows the tool. Long brief or field list?

Expected answer: The field list; short briefs are read. Add the roto or
clean-up part only for hair, glass or moving removal. File:
`playbooks/brief-the-desk.md`.

### CD223 (core)
How much do you lift distant blacks toward the plate's in haze?

Expected answer: 3 to 6 per cent, for distant things only. File: `uae.md`.

### CD224 (expert)
Despill on deeper skin: what goes wrong and what do you check?

Expected answer: Skin turns grey; check it against the plate after despill.
File: `uae.md`.

### CD225 (selection)
Brief: product on a sunlit terrace, soft studio shadow offered. Accept?

Expected answer: No; match the hard sun and the plate's shadow length. File:
`uae.md`.

### CD226 (core)
Which tool is the one desk tool the agent can run?

Expected answer: Blender, through its engine. File: `tools.md`.

### CD227 (expert)
A job needs Cryptomatte and the chosen tool lacks it. When do you change tool?

Expected answer: Before the first render; check the node list first. File:
`tools.md`.

### CD228 (selection)
Brief: a planar track will not hold on a shop sign. First tool?

Expected answer: Mocha Pro planar track, then any host. File: `tools.md`.
