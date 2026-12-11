# apekshik/anyscene

Read: 2026-12-11, README, `SKILL.md`, `builder/CRAFT.md`,
`camera/README.md`, `docs/ENDPOINT.md`, licence, on a shallow copy.
Nothing run, installed or copied.

## What it is

An agent skill (a long `SKILL.md`) plus scripts that build a dressed,
lit Blender room from a one-paragraph brief or reference pictures.
Every prop is generated as a picture, turned into a 3D model by two
image-to-3D models on fal, placed by script, lit, shot with a scripted
camera and graded in ffmpeg. A hosted fal endpoint runs the same
process unattended.

## Facts

- Maker: Apekshik Panigrahi (copyright holder); sister repos AnyShot, AnyKit
- Stars: 541 (forks 54)
- Last push: 2026-11-04 (last commit 2026-11-03)
- Created: 2026-10-30
- Licence: MIT (file read)
- Reuse: ideas yes; code yes (MIT, keep the copyright line).
  Not useful as code for us: needs Blender, a GPU and fal credit.

## What it does well

- **Gates.** Every step ends with a sheet the agent must look at
  before going on ("a script that ran proves nothing about how the
  scene looks"). Gates are concrete: a reference sheet with no brands,
  a picks sheet, a clay sheet, low-angle stills, framing stills.
- **Name the flaw, fix it in the script, check from a view that shows
  it.** A floating chair hides in a wide shot and shows at 30 cm off
  the floor. The check is chosen to expose the fault.
- **An outside critic.** The builder stops seeing its own flaws, so an
  independent reviewer compares the result with the reference.
- **Notes file.** One line for anything that cost more than ten
  minutes, read first by the next agent.
- **Spend log and budget table.** Every paid call is appended to a log;
  per-item and per-scene cost are stated up front (about 1.65 US
  dollars a prop, about 150 for 90 props, dated October 2026).
- **Ten dials.** Density, tidiness, wear, wetness, time of day,
  weather, atmosphere, power, warmth, look: independent controls that
  change one thing each, with a stated cost to change. A good model
  for a brief that must vary without a rebuild.
- **Two models, pick by looking.** The same reference goes to two
  generators and a human-readable rule of thumb comes out (one wins
  small printed items, the other big hard-surface heroes).

## Method and prompt pattern it teaches

- A **reference prompt template for scanning** an object: no real brand
  or logo, the whole object visible and centred, three-quarter view
  from slightly above, plain seamless grey ground, soft even light.
  The point is a prompt written for the next machine step, not for
  beauty.
- **Always check generated references for real brands**, even when
  told not to; regenerate with an invented one.
- **One fictional world** across every screen, sign and label in a set,
  at the right aspect ratio; exact signage text made as text, never
  drawn by a model.
- **Practical lights first, fills last and weak.** Light the way the
  real place would be lit.
- Camera brief fields: move, lens in millimetres, focus target, rack
  focus, handheld profile; framing stills, then low-resolution
  preview, then final.
- Keep camera at least 0.45 m from solid surfaces; never rack to a
  target the camera passes through.

## New against our pack

- Our pack already covers camera and motion words
  (`camera-and-motion-words.md`), reference roles, and a no-logo rule
  for clients. Not in our pack: the gate-with-a-sheet discipline for
  generated media, the "check from the view that shows the fault" rule,
  the independent-critic step, the dials idea, and the practical-first
  lighting order for set and still prompts.
- It is about 3D sets, not film prompts. The prompt pattern (object
  reference for another machine) matters only if we ever build sets or
  product props in 3D; our route is picture and film models.

## Wrong or unproven

- Cost and timing figures are the maker's own and dated 2026-10; no
  second source. A fal price could have moved since.
- Run on Windows with an NVIDIA GPU; results elsewhere unstated.
- Heavy: Blender 5, 12 to 16 GB GPU, fal key, Claude Code. The
  finished scenes (tens of gigabytes) are not in the repo, so the
  quality claims rest on screenshots only.
- The hosted endpoint link is a placeholder in the README.
- 90 props at about 150 dollars is a lot to spend for a marketing set;
  we would only do this for a hero set with a client brief that pays
  for it.

## Verdict: adapt (ideas only)

Do not adopt code. Adapt three process ideas into our own words:

1. Gate with a sheet, and an outside critic: add to
   `skills/generation-specialist/playbooks/` as a review step before
   any paid film batch, and to `fault-catalogue.md` as "how a fault
   is found".
2. Dials: add as a way to write a brief's variants (peak service
   against after close) in `prompt-method.md` layer 2.
3. Spend log per paid call: confirms our no-paid-call rule needs a
   log when a lead later allows spend.

Skip the Blender pipeline unless a client buys a 3D set.
