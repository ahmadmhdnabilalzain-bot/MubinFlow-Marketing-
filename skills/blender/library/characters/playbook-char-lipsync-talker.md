# Playbook: a talking character with an ElevenLabs voice

Read: 2026-12-13; the cue script and its Blender job were run with the
bpy 5.3.1 module [S755]; the voice and Rhubarb steps were not run.

Read for: an invented character that speaks a script, in English
or Arabic, for a Reel, an explainer or a welcome message. Files
used: [lip sync](character-lipsync.md),
[rigging](character-rigging-skinning.md), the
[elevenlabs](../../../elevenlabs/SKILL.md) pack,
[viseme-keys.mjs](../../scripts/viseme-keys.mjs).

## Fits and does not fit

- Fits: a speech-led film under 45 seconds with one voice.
- Does not fit: a silent film, a long film, or a film with several speakers.

Say in the job note why this playbook fits the brief and why the others
do not (LEDGER 4gx).

## Trigger

An approved script (one voice, under 45 seconds), the language, a
character and a voice choice. Refuse a cloned voice without the
speaker's consent, a real person's face, and any claim the client
has not confirmed.

## Steps

1. **Voice first.** Render and approve the audio
   ([speech-request.md](../../../elevenlabs/speech-request.md)); keep
   the final file, sample rate 44,100 Hz or 48,000 Hz.
2. **Convert** for Rhubarb: `ffmpeg -i voice.mp3 -ar 44100 -ac 1
   voice.wav` [S728].
3. **Cues.** `rhubarb -f json -r phonetic -d script.txt -o cues.json
   voice.wav` for Arabic; `-r pocketSphinx` for English [S728]. For a
   hero Arabic line use the alignment route instead:
   `node scripts/alignment-cues.mjs --in alignment.json --out
   cues.json`.
4. **Check the plan.** `node scripts/viseme-keys.mjs --cues cues.json
   --fps 24 --dry-run`; read the event count; fix odd cues by hand.
5. **Key** in Blender: write the job with `node scripts/viseme-keys.mjs
   --cues cues.json --fps 24 --object Face --out apply.py --save
   talk.blend`, then `blender -b char.blend --python apply.py`.
6. **Act.** Blinks, brows on stressed words, head sway; body gestures
   on key words.
7. **Test frames,** then render a PNG sequence.
8. **FFmpeg finish.** Mux with the voice and the end card:
   `ffmpeg -framerate 24 -i %05d.png -i voice.wav -c:v libx264
   -pix_fmt yuv420p -c:a aac -shortest out.mp4`; Arabic captions with
   libass as in
   [tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

## Decision points

- Rhubarb or alignment-derived cues for Arabic: short mascot lines,
  Rhubarb phonetic; hero lines, alignment plus the letter table
  ([character-lipsync.md](character-lipsync.md)).
- 3D shape keys or 2D mouth swaps: follow the character.
- Lead 80 ms by default; widen to 120 ms for a heavy head turn.

## Quality gate

Audio approved before animation; closed-lip sounds close; frame rate
of the script equals the scene's; Arabic line viewed by a native
reader; the audio and picture finish within one frame; voice rights
and synthetic-voice disclosure noted for the client.

## Worked example: Sahaab Skin Clinic

An invented 20-second welcome for Sahaab Skin Clinic (fixture
client): an animated guide, Noor (invented), explains what happens at
a first consultation: arrive, talk with the doctor, plan together,
in Arabic with English captions.
- Healthcare advertising needs the regulator's approval before it
  runs and a doctor reviews medical content; Dr Reem signs the
  script. No outcome claim, no before-and-after, no promise of
  results. The agent makes no claim that the film is approved.
- 1080 x 1920, 24 fps, 480 frames. Cycles at an example 20 seconds a
  frame: 9,600 s, 2.67 hours, USD 2.91 on an L40S, plus 20 per cent
  USD 3.49, about AED 13 after rounding up.
- Re-record cost: a changed line re-renders its shot only.

## Failure modes

- English recogniser on Arabic: wrong mouths [S728].
- Sound ahead of the mouth: no lead.
- Mouth open in pauses: rest shape not held.
