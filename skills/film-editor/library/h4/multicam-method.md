# Framework: multicam and sync, per editing seat

Verified: 2026-12-14

## When to use

Use it when one event, interview or performance was filmed by two or
more cameras, or picture and sound were recorded apart. It adds the
per-seat workflow to
[sync and multicam](../../../video-editing/sync-and-multicam.md),
which holds the two-system method. References are ideas (4gx).

## The method, any seat

1. Name the cameras before you import: A, B, C, plus the recorder.
   Put each camera's cards in its own folder; one angle is one camera.
2. Choose the sync source in this order: matching timecode (jam-synced,
   exact only as far as the timecode is), then audio waveform (every
   camera must have recorded sound), then a marker you place by eye
   on a clap or flash [S7100] [S7101].
3. Build the multicam clip; hide or file the sources so you cut the
   multicam, not the pieces [S7100] [S7101].
4. Check sync before cutting by comparing the two angles' waveforms;
   a flam or echo shows as doubled peaks [S7102]. Check it again at the end of
   a long take for drift.
5. Cut and switch live, then trim. Keep the best sound on one track
   under the whole cut, whichever angle is on screen.
6. Grade angles to match before the edit is shown, not after.

Starting point: drift beyond 1 frame over 10 minutes needs a re-sync in
pieces. [judgment] Drop frame timecode skips frame numbers 00 and 01 of
every minute except each tenth, at 29.97 fps, so the clock and the code
agree [S7111]; a plain code is 3.6 s behind the clock after an hour
[S7111] (108,000 frames take 3,603.6 s). Every camera and the project
must use one mode, or timecode sync drifts by seconds.
Run here: see "What was run" in [index](index.md); `edit-checks.mjs sync`
read a 137 ms offset between two PCM files cut 137 ms apart from one
source, and returned 137.
When to depart: a one-camera interview with a second angle that is a
punch-in of the same picture needs no multicam; use a reframe.
Trap: waveform sync fails on rooms with echo, music beds or two
speakers in different rooms; the result looks locked and drifts.

## Resolve (S7100)

- Select the clips, right-click, Create Multicam Clip Using Selected
  Clips. Angle Sync offers In or Out points, Timecode, Sound and
  Marker. Sound has a channel choice and a "split at gaps" option;
  "Detect clips from same camera" puts several files of one camera on
  one angle, by Camera, Angle, Reel or Roll/Card number [S7100].
- "Use source audio channels" keeps each recorded channel reachable.
  Open in Timeline shows a stack of angles to nudge sync (comma and
  full-stop keys) and to grade each angle separately [S7100].
- Edit page: choose Multicam in the Source Viewer; click an angle to
  cut and switch, Option-click to switch without a cut; keys 1 to 9
  cut. Choose audio, video or both for each switch [S7100].
- The Cut page has a Sync Bin and Live Overwrite for the same job
  [S7100]; Choosing below says when.
- Converting a compound clip or timeline to multicam is one way:
  convert a copy, never the original [S7100].

## Premiere (S16708, read 2026-12-14)

Clip > Create Multi-Camera Source Sequence, syncing by in or out
points, timecode, audio or clip marker. Offset Audio by takes -100 to
+100 frames; Create Single Multicam Source Sequence keeps gaps; audio
modes are Camera 1, All Cameras (up to 32 channels) and Switch Audio.
Full settings and traps: [Premiere reference](premiere-and-ae-reference.md).
Switching in the Program monitor with number keys is [judgment].

## Final Cut Pro (S7101, S7102)

- A multicam clip is made from the browser: automatic (with "Use audio
  for synchronization") or custom settings; the sources are hidden by
  default; angles may mix formats and frame rates, and an angle may
  hold several clips [S7101].
- Tips: record audio on every camera; duplicate the multicam clip
  before the angle editor; check sync by monitoring two angles at
  once; use proxy playback or optimised media for many angles
  [S7102].
- Other angles' audio can be enabled in the timeline after the cut
  with the audio inspector, then expanded to set levels [S7102].

## Choosing

- Timecode sync: fits a planned shoot with jam-synced cameras and a
  recorder. Not a phone-and-camera mix; phones carry no shared code.
- Waveform sync: fits a talk, a panel or a wedding with sound on
  every angle. Not a music video with playback in a loud hall, unless
  every camera hears the same playback.
- Marker sync: fits two cameras and a clear clap. Not ten cameras.
- Cut live with multicam: fits more than 25 minutes of talk or music.
  Not a three-shot sequence: edit it by hand.
- Resolve Cut page Sync Bin: fits a quick same-day event edit. Not a
  film with a grade and a mix: use the Edit page.
- Final Cut: fits a Mac team with mixed phone and camera angles.
  Premiere: fits a team already in Adobe.
