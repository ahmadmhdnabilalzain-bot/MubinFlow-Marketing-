# Reference: Final Cut Pro, libraries, roles, multicam and proxies

Verified: 2026-12-14. Read from Apple's Final Cut Pro User Guide for
Mac on 2026-12-14 [S7101] to [S7105]; the page lists versions 10.4.7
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
   in the notes. The XML export side was not read today.
Starting point: proxies at half frame size for 4K phone files, H.264
or ProRes Proxy per the Transcode window's choices [S7105]. [judgment]
Trap: the same subrole given to two components merges them inside
compound and multicam clips [S7103]; give each its own.
When to depart: a one-day film with one camera needs no roles beyond
the defaults.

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
