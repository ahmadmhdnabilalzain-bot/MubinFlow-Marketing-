# Questions: film-editor, unit D48 (editing seats and licences)

Technical questions only (4gs). Keys give the file and source. Files
are under `skills/film-editor/`. Read 2026-12-14.

### D1 A 29.97 clip sits in a new 25 fps Premiere sequence. Result?
It is conformed to the sequence timebase, so state the frame rate on
every request; timebase is locked once the sequence exists.
`library/h4/premiere-and-ae-reference.md` [S16703].

### D2 (expert) What does Editing Mode set in a Premiere sequence?
Only the format of preview and playback files, not the final movie;
output is set at export. `premiere-and-ae-reference.md` [S16703].

### D3 What is the largest Premiere sequence frame size?
10,240 x 8,192. `premiere-and-ae-reference.md` [S16703].

### D4 (expert) Premiere AAF for Avid Media Composer: which tick, and why?
Use tape sources when present only: it links to the original media and
keeps the channelisation. Premiere's AAF does not relink on its own in
Avid; use Batch Import. `premiere-and-ae-reference.md` [S16704].

### D5 (expert) Premiere AAF for Pro Tools: which choices?
Breakout to Mono; Separate Audio keeps more metadata; Broadcast Wave
keeps iXML; Trim Audio Files with handle frames. [S16704].

### D6 Why does an AAF with a transition fail at a clip edge?
Each clip must be at least as long as the transition, and a clip with
two must be as long as both together. [S16704].

### D7 (selection) A finisher on Premiere asks for the cut. EDL, AAF or XML?
EDL for a simple cut (one video track, no nests); AAF for sound to
Pro Tools or Avid; XML only for Final Cut 7 or a conversion tool. Send a
reference movie with any of them. `premiere-and-ae-reference.md`
[S16704] [S16705] [S16706].

### D8 What does Premiere's EDL export hold best?
CMX 3600 with one video track, two stereo audio tracks and no nested
sequences. [S16705].

### D9 (expert) Premiere multicam: offset audio range, and audio modes?
-100 to +100 frames; Camera 1, All Cameras (up to 32 channels) or
Switch Audio. `premiere-and-ae-reference.md` [S16708].

### D10 (selection) Multicam shoot, no timecode, one clap: sync how?
By audio or clip marker; timecode only if cameras were jam-synced.
[S16708].

### D11 Four ingest actions in Premiere?
Copy, Transcode, Create Proxies, Copy and Create Proxies. [S16707].

### D12 (expert) What does a Premiere proxy project not support?
Dynamic Link to After Effects, editing audio in Audition; Premiere and
After Effects proxies are separate features. [S16707].

### D13 In Resolve, when can the timeline frame rate be changed?
Only before any media is in the Media Pool; likewise the mixed frame
rate format. `resolve-edit-page.md` [S16710].

### D14 (expert) Resolve: edited timeline imported from AAF, export again?
Generate New AAF, which drops audio and effects Resolve does not
support; an unedited import can be exported with its originals. XML
keeps unsupported effects. [S16710].

### D15 What does a Resolve EDL export?
One video track only, the track with the destination control.
[S16710].

### D16 (selection) 10-bit 100 fps UHD film, a person with free Resolve?
No: free is 8-bit to 60 fps and UHD; the job needs Studio. [S16715].

### D17 Final Cut proxy codecs and sizes?
ProRes 422 Proxy or HEVC; 100, 50, 25, 12.5 percent or ceilings of
3840 x 2160, 1920 x 1080, 960 x 540. `final-cut-reference.md` [S16711].

### D18 (expert) FCPXML version rule and bundle?
Current version by default, two earlier on offer; 1.10 and later writes
a .fcpxmld bundle and is needed for object tracking and Cinematic mode.
[S16711].

### D19 (selection) Tool reads only an old single-file FCPXML. Action?
Export an earlier XML version for it; compare clip names and ranges on
return. [S16711].

### D20 (expert) Resolve to Avid round trip: preset and codec order?
Avid AAF preset, choose a DNxHR codec before resolution, graded MXF to
Avid MediaFiles MXF, rebuild the database, then import the AAF.
`avid-and-frameio.md` [S16712].

### D21 Name the DNxHR families.
LB, HQ, HQX (10-bit), 444. [S16713] (2019 guide).

### D22 Why must a clip carry a reel ID for Avid?
A missing reel or tape ID breaks relink and conform downstream.
[S16713].

### D23 Frame.io web upload limits?
500 assets at once, 250 folders, 10 deep, 10 queued jobs; 5 TB an asset.
`avid-and-frameio.md` [S16714].

### D24 (selection) Client has no Frame.io account. Review route?
A watermarked file and a comment sheet. [S16714] [judgment].

### D25 Remotion: who is free, who pays?
Free to 3 people and non-profits; Company licence from 4, USD 25 a month
a creator or USD 0.01 a render from USD 100 a month.
`frameworks/code-rendered-video.md` [S16700].

### D26 (expert) Agency delivers only MP4s: whose headcount counts?
The agency's only. If the client owns or runs the project, both add.
[S16701].

### D27 (selection) Client wants the Remotion repo. Consequence?
The licence duty moves to the project owner; agency delivers files
instead. [S16701].

### D28 What changes from Remotion 5.0?
Contractors and founders count toward headcount; Automators must report
usage; staying on 4.0 is allowed. [S16702].
