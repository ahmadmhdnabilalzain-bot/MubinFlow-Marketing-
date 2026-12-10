ROLE: WORKER

# Brief: build what is missing (BG1 to BG4)

Owner (`LEDGER.md` 4cz, 4db, 4dc): we launch only when every kind of
media in the study can be made; what is missing is built. Best model
only; delivery size, no 4K unless the client asks. Read
`docs/benchmarks/routes/` (your gaps' files and both READMEs) and
`skills/generation-specialist/playbooks/make-a-full-film.md` first.

Common rules: no paid generation and no sign-ups. Gemini viewing of
public samples or of our own free renders is allowed, cap USD 1 per
unit (relay path `<relay base>/generativelanguage.googleapis.com/...`,
no key header, curl; never write the relay address in a file). Every
unit ends its route file with "Proof still needed": the exact paid
test, its model, length and dated cost, so the owner can approve the
two or three proof posts (4cy). Renders are not committed; describe
them and keep frame checks in the route file. British spelling;
lines at most 80 characters; files about 300 lines, functions about
30; no claim of compliance or certification; people are AI
characters (4cq). Branch in your kickoff message; push only there; no
pull request. Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr`
with send_message.

## BG1: 3D routes (G07 macro and gems, G10 CGI and tower reveal,
## product turns)

Build Blender (headless; `pip install bpy` if Blender is absent)
templates for: a product turntable from a client model or from a
simple model made from the client's pictures; a macro jewellery shot
with exact stone count; a tower reveal with sky, sun and Arabic title.
Render each free at delivery size with stand-in models we make, check
frames with Gemini, and record the result. Files: new files under
`packages/edit/src/` named `blender-tpl-*.ts` with tests, new
playbooks `skills/blender/playbook-3d-routes.md`, evals
`evals/blender/scenarios-bg1.md`, route updates in
`docs/benchmarks/routes/g07-*.md`, `g10-*.md`. 120 minutes. Full
`npm run check` must pass.

## BG2: our own tools, proven free (G02 cards, G05 captions, G06
## edit craft, G15 Arabic type)

With our own code (`packages/studio`, `packages/edit`) and ffmpeg,
make free proof renders on stand-in material we make: a 5-slide
bilingual carousel at 1080x1350, a 20 s clip with timed English and
Arabic burned-in captions and a kinetic Arabic title, and a 20 s edit
with a whip, a speed ramp and a split screen cut to a beat grid.
Check each with Gemini against the bar in `standard.md`; fix the code
where it fails, with tests. Files: existing and new files in
`packages/studio/src/` and `packages/edit/src/` except `blender-*`,
`index.ts` exports, their tests, and route updates in
`docs/benchmarks/routes/g02-*.md`, `g05-*.md`, `g06-*.md`,
`g15-*.md`. 120 minutes. Full `npm run check` must pass.

## BG3: talking head and Arabic lip-sync (G08, G20)

Build the route in code with stand-ins: script, then voice
(ElevenLabs, Gulf voices named in `g20-*.md`), then lip-sync (the best
lip-sync model reachable through our keys; compare candidates on
evidence), then a Gemini check that the transcript matches the script
and the mouth matches the sound, then the attested-usage check for
Arabic. Refuse a clip over the length the model holds; plan longer
speech as cut-away shots. Files: new files `packages/media-gen/src/
lipsync-*.ts` with tests (no paid call), new playbook
`skills/generation-specialist/playbooks/talking-head-lip-sync.md`,
evals `evals/generation-specialist/scenarios-bg3.md`, route updates in
`g08-*.md`, `g20-*.md`. 120 minutes. Full `npm run check` must pass.

## BG4: places, mascots, aerials, crowds (G12, G16, G17, G18)

Write the routes as playbooks, built on the continuity kit and the
full-film playbook: the same room across shots and a property
walk-through from the client's photographs (G12); a mascot held across
clips, by trained identity (Higgsfield Elements or Soul ID, or a LoRA
on RunPod) with a model sheet (G18); aerial, drone and time-lapse
looks with skyline from the client's or licensed plates (G16); two to
five people and crowds by layering and cuts, with contact shown by
cuts on action (G17). Files: new playbooks in
`skills/generation-specialist/playbooks/` named `place-*.md`,
`mascot-*.md`, `aerial-*.md`, `crowd-*.md`, evals
`evals/generation-specialist/scenarios-bg4.md`, route updates in
`g12-*.md`, `g16-*.md`, `g17-*.md`, `g18-*.md`. Checks: check-lines,
check-org, `validate-pack --all`, `npm run -s gen:check`. 90 minutes.
