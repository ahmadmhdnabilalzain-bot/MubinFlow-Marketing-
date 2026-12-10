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
4. Start each shot from an approved still of the mascot in that scene;
   the prompt carries action and camera only, with the mascot named,
   never described again. Keep shots at 8 seconds at most.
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

## Output

The mascot sheet, the model sheet, the identity id, shot rows with
start stills, drift rows, and the voice id.

## Failure modes

- Describing the mascot again in each prompt.
- Inventing sides the artwork does not show.
- Colour judged by eye.
- A long take where cuts would hold.
- Training a likeness of a real person into a mascot without consent.

## Effort

Half a day for sheet, views and test stills; ten minutes a shot to
check. Proof PT14 is the first test.
