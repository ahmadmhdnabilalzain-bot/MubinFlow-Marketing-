# Questions: film-editor, unit D30 (depth, continuation)

Technical questions only (4gs). Keys give the file and source. Tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others.

### D1 (expert) You write an AAF from an OTIO cut built by hand, with file
  paths as media. What happens in the run here, and why?
The writer fails with "Cannot find mob ID for clip": the adapter expects
media that came from an AAF, and a path-only clip has no mob id. Ask the
NLE for its own AAF.
`film-editor/library/h9/interchange-reference.md` [S14901]

### D2 (selection) A colourist needs picture only, a mixer needs Pro Tools,
  a compositor needs a range. Which format each, and why not one for all?
EDL plus a reference render; the NLE's own AAF; an image sequence or clip
with a frame list. One format cannot serve all: EDL drops audio, OTIO does
not reach Pro Tools, AAF drops effects.
`film-editor/library/h9/interchange-reference.md` [S14900][S14901]

### D3 What does the FCPXML adapter not support?
Transitions, audio and video effects, and speed effects.
`film-editor/library/h9/interchange-reference.md` [S14902]

### D4 (expert) Why are narration lines sent to ElevenLabs one by one with
  the text before and after?
Separate takes join with the same pace and breath only when
`previous_text` and `next_text` are given; one long file cannot be moved
line by line after a change.
`film-editor/frameworks/voice-handover-elevenlabs.md` [S14903]

### D5 Can a seed be relied on to regenerate the same line?
No. The vendor says it is a best effort and determinism is not
guaranteed; keep the accepted file.
`film-editor/frameworks/voice-handover-elevenlabs.md` [S14903]

### D6 (selection) A director's scratch read has the right timing; the
  client wants another voice. Text to speech or voice changer?
Voice changer: it keeps timing and emotion. Text to speech fits a locked
script with a free pace. A noisy recording is re-recorded first.
`film-editor/frameworks/voice-handover-elevenlabs.md` [S14904]

### D7 What does a client voice need before the voice changer, if the
  history must not be kept?
`enable_logging` set to false (zero retention).
`film-editor/frameworks/voice-handover-elevenlabs.md` [S14904]

### D8 (selection) Fifty clips need the same lower third with new names.
  Timeline or code?
Code (Remotion or HyperFrames) when the layout is fixed and versions
exceed about ten; a timeline when footage is chosen by eye or versions are
few. Judgment, not measured.
`film-editor/frameworks/code-rendered-video.md` [S14906][S14907]

### D9 (expert) A code-rendered animation drifts between two renders. Cause?
It is driven by wall-clock time, not the frame number; drive every
animation from the frame so the same input gives the same video.
`film-editor/frameworks/code-rendered-video.md` [S14906]

### D10 What does HyperFrames need to render, and what is its licence?
Node.js 22.19 or later and FFmpeg; Apache 2.0.
`film-editor/frameworks/code-rendered-video.md` [S14906]
