# Premiere Pro, DaVinci Resolve and Final Cut Pro: seats and routes

Verified: 2026-12-10; Premiere and Final Cut lines re-read 2026-12-14

Read when a client, a freelancer or a brief names one of the three
editing applications, or when you must decide where a film is finished.
The agency has no seat in any of them (standing ruling, LEDGER 4bv: Resolve
Studio and Adobe are not bought; the editor is Blender driven by code,
with FFmpeg, on a rented machine; free Resolve is held in reserve for a
type of film a test shows Blender cannot finish). So for each tool this
file says what a senior gets from it, how you get the same result, and
what you write for a person who has the seat. Never write that you used
an application you cannot open. Control names per application are in the
[video-editing](../../video-editing/SKILL.md) pack's tool map.

## The rule for all three

1. Decide whether the work needs the application at all. It does only if
   a person outside the agency must open the cut in it, or the film needs
   a feature the house engine lacks (a magic mask, a grade inside a mask).
2. If not, cut in the suite and deliver files.
3. If yes, build the package in
   [hand over to a person](../playbooks/hand-over-to-a-person.md) and
   name the person's seat in the `video-deliverable`'s open items.
4. Take the work back against the lock list. Done when the returned cut's
   shot rows equal the lock list.

## Premiere Pro

- Senior use: the agency-standard editor for client hand-over; multi- sequence
  assembly (one sequence per version), text-based and paper edits from a
  transcript, Essential Graphics titles, Dynamic Link to After Effects, a
  proxy workflow for heavy footage, project files a client's own editor can
  open. Text-based editing was read on 2026-12-24 [S27]; other Adobe pages on
  2026-12-14 through a browser reader [S16703] to [S16709].
- What the senior gets: speed on long timelines and a project file the
  client's team already knows.
- How you get the same: a locked cut in the suite is a stack of tracks of
  clips with source ranges, the model OTIO shares [S7][S8]. Write it as
  OTIO, CMX3600 EDL or FCPXML [S19]. Which of these Premiere imports,
  and in which version, still depends on the person's build: ask the
  person with the seat to confirm the form before sending, and offer
  more than one (EDL for cuts, FCPXML or OTIO if their import takes
  it). Adobe's own pages read 2026-12-14: Premiere exports CMX 3600 EDL,
  AAF and Final Cut Pro XML [S16704] [S16705] [S16706]; its Import list
  names Final Cut Pro X XML and Avid project files; the detail is in the
  [Premiere reference](../library/h4/premiere-and-ae-reference.md).
  Sequence-per-version becomes one timeline file per version,
  named by the version rule (`..._v2`).
- What does not come: a native Premiere project file; Essential Graphics
  templates; Dynamic Link; markers beyond the lock list. Say so in the
  hand-over. The agent cannot produce a `.prproj`; a person with a seat
  makes it from the interchange file.
- A client who "needs the Premiere project": the answer is a conformed
  package, not a promise. Offer: interchange file, media list, reference
  render with burned timecode, caption files, fonts; the person at the
  client with a seat builds the project. Paying an outside seat holder is
  an owner decision; nothing waits for one.
- Failure: a project saved in a newer version will not open in an older
  one [judgment]; ask the person's version before sending anything that
  names one.

## DaVinci Resolve

- Senior use: cut and Edit pages, Fusion, Color and Fairlight in one
  project; Studio's smart tools; the free version for grading and conform.
- Facts read [S23]: Studio costs USD 295 once; the free version works with
  8-bit formats up to 60 fps and UHD 3840 x 2160 and includes multi-user
  collaboration and HDR grading; Studio adds 10-bit up to 120 fps and
  beyond-4K, text-based editing, magic mask, smart reframe, scene cut
  detection, object removal, AI noise reduction and voice isolation (the
  Neural Engine), and Dolby Vision. The page names Resolve 21.
- The agency's position: no Studio seat. Free Resolve is reserve, decided
  by the lead after a real test per type of film (4bv). Studio's Python
  scripting is a Studio feature [S12], so no server route exists.
- How you get the same result:
  - Cut, trim, retime: the suite.
  - Grade: your grade pass (the colour-grading pack; Blender's limits).
  - Fairlight sound: your sound pass (the sound-design pack).
  - Magic mask, object removal, smart reframe, noise reduction: refused by
    the suite as `not-connected` where they need a model [S19]; cut-outs
    and clean-up go to your composite pass; reframing is in
    [reframing](reframing.md).
  - Scene cut detection on a long source: `edit_look` reports shot
    changes, with the dissolve caveat in [tools](../tools.md).
- When a person with free Resolve is the route: a grade-and-conform job at
  8-bit, 60 fps or less, UHD or less. Above that (10-bit, 120 fps) the free
  version stops [S23]; the film goes to a person with Studio or stays
  open.
- Failure: a hand-over assumes Studio features. Check the person's
  edition before writing a step that needs one.

## Final Cut Pro

- Senior use: the magnetic timeline for same-day turnarounds, keywords and
  Smart Collections for logging, roles to organise and export audio, XML
  transfer, Mac only [S24]. Proxy, import and XML pages read 2026-12-14
  [S16711].
- What the senior gets: speed on short vertical work and roles-based audio
  export (dialogue, music, effects as separate files) that a mixer can
  take.
- The only route is FCPXML. The suite writes and reads FCPXML 1.10 [S19];
  Final Cut offers the current version and two earlier ones on export, and
  writes a .fcpxmld bundle from 1.10 [S16711].
  What it loses on the way, by the suite's own statement: masks,
  stabilising, titles and sound tracks in some forms [S19]; the file says
  so. Add [judgment]: the magnetic timeline has no tracks, so a person
  reads connected clips, not lanes; roles do not survive unless the
  package says which clip is which role.
- How you get the same: a role list in the hand-over note (voice, music,
  effects by clip), because the sound pass's stems are the audio
  hand-off, not Final Cut's roles export.
- Failure: FCPXML round-trips that rename clips; compare clip names and
  source ranges on return.

## Choosing a seat for a person

| Need | Route |
|---|---|
| Client's own editor must open the cut | EDL or OTIO, plus reference |
| Mac turnaround, same day | FCPXML to a person with Final Cut |
| Grade at UHD, 8-bit | free Resolve, person's hands |
| Grade above that, or smart tools | client's own Studio holder |
| Titles with live templates | client's After Effects editor |
| Nothing leaves the agency | the suite and `film_finish` |

## Sources that stay unread

After Effects help; Avid's own product pages (403). The decision rule
does not depend on them. Premiere, Resolve, Final Cut, Avid and
Frame.io settings: see the [reference files](../library/h4/index.md).
