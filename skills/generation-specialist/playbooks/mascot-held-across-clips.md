# Playbook: a mascot held across clips

Verified: 2026-12-10

## Trigger

A character that is not a person, a mascot, cartoon, animal or product
character, must be the same across clips, versions and languages. Gap
G18; route file `docs/benchmarks/routes/g18-*.md`. Built on
[AI characters](ai-characters-across-shots.md) and
[make a full film](make-a-full-film.md).

## Inputs

The client's mascot artwork or 3D model, its colours (codes), the
brand guidelines and the voice brief. We never invent the client's
mascot: a new one is a brand decision for the brand's owner, who
signs it before work. If the artwork is a person's likeness, see
[people and consent](people-and-consent.md).

## Steps

1. Write the mascot sheet: name, id, silhouette, proportions (head to
   body, eye size), colours by code, markers (the one or two bold
   features that identify it), what it never does. Done when the sheet
   fits a page.
2. Make the model sheet from the artwork: front, three-quarter, side,
   back, and three expressions, on a plain ground in one light. Six
   views at least. Done when the six agree on silhouette and colour
   and the client has approved the sheet in writing.
3. Choose how identity is held, by what the mascot needs:
   - Higgsfield Element (a trained identity saved once and typed into
     each shot) when the mascot recurs in many clips and the model
     takes Elements; Soul ID is built for people, so test it on a
     mascot before relying on it.
   - A LoRA on RunPod when the model on the route cannot take an
     Element or a cost point favours it; the dataset is the sheet views
     plus approved frames, varied in angle and light.
   - Sheet references only, for one or two clips.
   Done when the identity id or the reference list is on the sheet and
   three test stills agree with the sheet.
4. Write the descriptor once: one fixed block with the name, the
   silhouette, the colour codes and the markers. Paste it whole into
   every prompt for the mascot; never shorten it, never reword it,
   never trim it to fit a limit. A shortened descriptor is the
   commonest cause of drift [judgment, from the repository study].
   Start each shot from an approved still of the mascot in that scene;
   the prompt otherwise carries action and camera only. Keep shots at
   8 seconds at most.
4a. Stress test before any scene is queued: render the mascot at
   three or more angles (front, three-quarter, side, back), at three
   shot sizes (wide, medium, close), in the light of each scene
   planned, and in a two-shot with each co-star. Done when every
   frame passes the drift check of step 5. A front view alone is not
   a character; scenes that need an untested view wait.
4b. Sign-off: the Creative Director signs the stress test, in
   writing, before any scene is queued. No scene starts while any
   asset in its set is a draft. If the test moves the scenes' date,
   say so in the sign-off request, with the new date.
5. Drift check on first, middle and last frame against the sheet:
   silhouette, proportions, colour codes, markers, the hands or paws.
   Colour is measured on the frame against the code. A drifted shot
   returns to its still.
6. For a hero scene, a long shot or a turn the model fails, build the
   mascot as a rig in Blender and render it; the character is then the
   same every frame. Check one proof frame against the sheet first.
7. Voice: design one voice in ElevenLabs, save it once and reuse it for
   every line. Where the mouth shows, fit lip movement with the lip-sync
   tool on the finished clip, then check mouth against sound.
8. Return shots with the sheet and the drift rows to the editor.

## Decision points

- The mascot has no mouth or face: lip-sync is not needed; move it by
  body, and keep the voice as an off-screen line.
- A clip over about 15 seconds: cut into shots; makers report drift in
  colour and proportion after that.
- The client has only a flat logo mascot: ask for the layered artwork
  or turn it as a Blender model made from it; do not invent the back.
- Two mascots in one shot: a sheet each, named; split the shot if they
  swap colour.

## Choosing

- Sheet references only: fits one or two clips; does not fit a
  campaign, where the drift table fails by the fourth clip.
- Higgsfield Element: fits a mascot in many clips on a model that takes
  Elements; does not fit a route whose model cannot take one, and Soul
  ID is built for people, so test it first.
- LoRA on RunPod: fits a model with no Element route or a volume that
  repays the setup; does not fit a short job, since training and
  hosting cost more than the clips (the open-models file gives the
  formula).
- Near alternative: a composite of the artwork (see [composite or
  generate](composite-or-generate.md)); right when the mascot is flat
  and the move is a slide, wrong when it turns.

## Output

The mascot sheet, the model sheet, the identity id, shot rows with
start stills, drift rows, and the voice id.

## Failure modes

- Describing the mascot afresh, or shortening the descriptor, in a prompt.
- Inventing sides the artwork does not show.
- Colour judged by eye, not measured.
- A long take where cuts would hold.
- Training a likeness of a real person into a mascot without consent.

## Effort

Half a day for sheet, views and test stills; ten minutes a shot to
check. Proof PT14 is the first test.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
