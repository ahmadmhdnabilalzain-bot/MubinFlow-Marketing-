# Reference: Final Cut Pro, libraries, roles, multicam and proxies

Verified: 2026-12-14. Read from Apple's Final Cut Pro User Guide for
Mac on 2026-12-14 [S7101] to [S7105]
and [S16711]; the page lists versions 10.4.7
to 13.0.

## When to use

The agency holds no Final Cut seat (LEDGER 4bv). Read it to brief a
person on a Mac, to read what they return, and to write a hand-over.
Never write that you used Final Cut. References are ideas (4gx).

## How the application thinks

- Magnetic timeline: clips connect to a storyline, so moving one
  moves what hangs from it. [judgment: the guide's intro was not read]
- A library holds events (media) and projects (cuts). Move or copy
  clips between libraries and the custom roles go with them [S7103].
- Keywords on ranges give keyword collections that follow the tags
  [S7104].
- Roles are the sound and picture categories. Every clip component
  has one subrole; a role cannot be set on part of a clip; a change
  to a role inside a compound or multicam clip changes every copy
  in the library [S7103].
- Multicam: build automatically (with audio sync) or by custom
  settings; angles can mix formats and frame rates; originals are
  hidden by default; the angle editor adjusts sync [S7101] [S7102].
- Proxies: made at import or from the Info inspector with Transcode
  Media; a red triangle shows a clip with no proxy, and a green
  circle shows one is ready; view settings switch proxy and original
  playback [S7105].

## The method for a person on this seat

1. Set up the library: one event per shoot day, one per music and
   graphics, one for generated material. Name the events by date.
2. Assign roles on import: dialogue, music, effects, voice-over,
   plus a caption role per language [S7103].
3. Tag with keywords while viewing; make a favourite for the best
   take; keep the keyword list short [S7104].
4. For many angles, make proxies first and set the viewer to
   proxy [S7102] [S7105].
5. Duplicate a multicam clip before opening the angle editor
   [S7102].
6. Hand over as a library with media, or by XML; the lock list goes
   in the notes (settings below).
Starting point: proxies at half frame size for 4K phone files; the
codec is ProRes 422 Proxy or HEVC [S16711]. [judgment]
Trap: the same subrole given to two components merges them inside
compound and multicam clips [S7103]; give each its own.
When to depart: a one-day film with one camera needs no roles beyond
the defaults.

## Settings read on 2026-12-14 [S16711]

- Optimised media transcodes to Apple ProRes 422 for editing speed and
  colour; the option is dimmed when the camera format already edits
  well.
- Proxy media is ProRes 422 Proxy (best editing speed, larger files) or
  HEVC (smaller files). Frame size: Same as Source (100 percent), 50,
  25 or 12.5 percent, or a ceiling of 3840 x 2160, 1920 x 1080 or
  960 x 540; the aspect ratio is kept.
- Both can be made at import, from Transcode Media on selected clips,
  or from the Info inspector for one clip. Transcoding runs in the
  background and the originals are kept. The viewer's View menu
  switches optimised or original, proxy preferred, or proxy only; set
  it back before sharing.
- Import: Copy to library, or Leave files in place, which makes
  symbolic links; File > Consolidate Event Files turns the links into
  real files. Keyword collections can follow Finder tags or folders.
  Analysis options include balance colour, find people, visual search,
  audio transcription, fix audio problems, and remove silent channels.
  Assign Audio Role sets one role for every clip on import.
- XML: File > Export XML on a library, event, project or clip. The
  metadata view chosen decides what is written. The current XML
  version is the default; two earlier versions are offered for
  software that cannot read it. Version 1.10 and later is needed for
  object tracking and Cinematic mode clips, and writes a bundle with
  the extension .fcpxmld.
Trap: sending an FCPXML bundle to a tool that reads only the older
single file: export the earlier version for it, and compare clip names
and source ranges on return.
Trap: a library with Leave files in place copied to another disk keeps
links to the old paths; consolidate first.

## Choosing

- Final Cut: fits a Mac team, many phone and camera angles, fast
  turnaround. It does not fit a mixed Windows team, or a pipeline
  that needs scripted automation: the house engine does that.
- Roles: fit any film with a mix to a person; they do not matter for
  a silent cut.
- Keyword collections: fit libraries over 200 clips. They do not fit
  a short; two bins would do.
- Optimised media versus proxy: optimised fits editing heavy camera
  files at full quality; proxy fits many angles or a slow disk
  [S7102] [S7105].
- The nearest alternative is Resolve:
  [Resolve reference](resolve-edit-page.md).

Related: [bins and selects](bins-and-selects.md), [index](index.md).
