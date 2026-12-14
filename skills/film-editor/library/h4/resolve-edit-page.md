# Reference: DaVinci Resolve edit page, Fusion clips and proxies

Verified: 2026-12-14. Version read: DaVinci Resolve 19.1 manual,
February 2025 [S7100].

## When to use

The agency edits in Blender with FFmpeg and holds no Resolve seat
(LEDGER 4bv). Read this to brief a person who has the seat, to judge
a cut returned from one, or to write a hand-over that survives the
trip. Never write that you used Resolve. Free Resolve is held in
reserve; the Studio licence is a purchase and needs the owner.
References are ideas (4gx).

## The pages and what each is for

Media (import, metadata, proxies), Cut (fast cutting), Edit (the
full timeline), Fusion (node compositing), Color, Fairlight (sound),
Deliver [S7100]. One project holds all pages, so a clip edited on
Edit is the same clip graded on Color. That is the reason to finish
in one application.

## The edit commands

Rule: choose the edit by what the timeline should do to what is there.
- Insert (F9): pushes everything later. Overwrite (F10): replaces what
  it lands on. Replace (F11): swaps one clip for another and keeps
  length and position. Place on Top (F12): puts it on a higher track.
  Ripple Overwrite (Shift-F10): overwrites and closes the gap.
  Fit to Fill (Shift-F11): retimes the clip to the marked gap.
  Append to End (Shift-F12) [S7100].
- Three-point editing: set any three of source in, source out,
  timeline in, timeline out; the fourth is worked out [S7100].
- Trim: the Trim tool does slip, slide, ripple and roll. Slip moves
  the picture inside a fixed clip; slide moves the clip and changes
  its neighbours' lengths; roll moves one cut point; ripple changes
  length and moves all that follows. Comma and period nudge; the S
  key toggles slip and slide. Dynamic Trim runs the change with the
  JKL keys [S7100].
- Sync: slip, roll and slide leave the rest of the timeline alone;
  ripple can break sync far away, so use it with care [S7100].
Starting point: roll to fix a cut, slip to change what is seen, ripple
only on a track with no sound sync to hold. [judgment]
Trap: Replace and Fit to Fill look the same on a short gap; Fit to
Fill changes speed, so a 2 s clip fitted to a 3 s gap plays at 67 %
and may look slow. Check the speed it set.

## Compound clips, Fusion clips, adjustment clips

- A compound clip packs a stack into one clip, for tidiness and for
  moving several layers as one.
- A Fusion clip (New Fusion Clip from the right-click menu) sends a
  stack to the Fusion page; its working resolution is the timeline's,
  whatever the source, so a 4K source in an HD timeline is compositor
  work at HD [S7100]. Set the timeline size before you make it.
- An adjustment clip puts one correction or effect over every clip
  beneath it [S7100].
Trap: effects inside a compound clip hide from the timeline view; list
them in the hand-over notes.

## Proxies and the render cache

- Generate Proxy Media from the Media Pool; the project settings
  choose the proxy resolution (original, half, quarter, eighth,
  sixteenth, or automatic) and the format (ProRes, DNxHR, H.264,
  H.265) [S7100]. Proxies link to the source by metadata, so the
  grade and the final render use the originals.
- Starting point: half resolution ProRes Proxy or DNxHR LB for
  4K camera files; H.264 only to send across the internet. [judgment]
- Trap: a proxy carries the audio embedded; replacement audio synced
  later is not in it [S7100]. Relink to originals before the final.

## What to write for a person who has the seat

1. Timeline name, frame rate, resolution, colour management setting.
2. Media list with paths; a proxy note.
3. Compound and Fusion clips listed with what is inside.
4. Roles: which tracks are dialogue, music, effects.
5. The lock list (see [picture lock](../../frameworks/picture-lock.md)).

## Choosing

- Edit page: fits a film that will be graded and mixed on the same
  project. It does not fit a 15 s vertical bumper with one editor and
  a phone; CapCut or the house engine is quicker.
- Cut page: fits an event edit in hours, with sync bin and live
  overwrite. It does not fit a film with layered titles.
- Fusion clip: fits a few shots of compositing. A film-long
  composite wants the compositor's own pack.
- Proxies: fit 4K and RAW on a thin machine; skip them when the
  material is light H.264 on a fast disk.
- Free Resolve versus Studio: free fits a person who only cuts and
  grades; features that need Studio are listed in the vendor's
  comparison page; check before you promise a person a result
  (unread today: the page was not fetched).

Related: [grade in the edit](grade-in-the-edit.md),
[seats](../../frameworks/nle-seats-and-routes.md), [index](index.md).
