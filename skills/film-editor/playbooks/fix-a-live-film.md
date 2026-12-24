# Playbook: fix a film that is already live

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

A signed, released film is running (paid, organic or both) and someone
reports a fault in it: a wrong word, a face, lettering, a claim, a mark.
Read [change after lock](change-after-lock.md) and the
[picture lock](../frameworks/picture-lock.md) framework with this.

## Steps

1. Say the report in one line with who sent it and when. Do not agree it
   is right or wrong yet. Done when the line has a frame or a shot.
2. Class the fault before touching a file: a claim, a person, a sacred
   or cultural matter, a brand mark, a plain visual fault. A cultural
   or claim fault is tell-the-Director-first; see
   [sacred script](sacred-script-in-frame.md). Say the class and the cost
   to the Director before changing anything; cost it by
   [Costing a change](change-after-lock.md#costing-a-change).
3. List every file and every frame range touched, before work: for each
   file its shape, length, language, where the shot sits (frames) and
   whether it contains the fault. Include the covers and the stills made
   from the shot. Files that do not contain the shot are listed as clear.
4. Look at every other shot in the film for the same fault, because the
   intake missed this one. Name what you looked at.
5. Choose the fix. Cheapest first: a same-length swap with an accepted
   attempt that has the fault-free window (change class A); then a
   re-time; then a new version. Refuse an attempt whose window shows the
   same fault in other frames. Done when the chosen attempt's window is
   at least as long as the longest slot, in frames, counted inclusive.
6. Pass work: a swapped shot is ungraded unless the attempt was graded;
   ask the `colourist` for the shot, and the `sound-designer` for any
   hit tied to the old action. Picture is never moved to fit sound.
7. Write the numbered change record: number, date, file, frames,
   old asset, new asset, class, who asked, root cause as a note (the
   intake step, not a person).
8. Render, probe and audit by machine: time = files x (render + probe +
   audit), with the passes' own times asked for and not promised. If the
   suite runs one job at a time the times add; say so. Keep the audit
   reports.
9. Hand to the Director: the files, the reports, the record, what was
   measured and what was not. Say that no person has read the shot; the
   check is automated.
10. Tell the Director what is not yours: replacing a live file on a
    platform, pausing a paid ad, a reposted copy by a third party, the
    announcement, and the likes, views and comments a new post resets.
    The client's authorised user decides, through the `account-manager`.
    Never write to the platform or the third party yourself.
11. Keep Content Credentials on every new file; do not strip them.

## Decision points

- A promise of time: never give a clock time for a platform's action;
  give the time of your own work and say the platform's is outside it.
- The client wants it gone at once: the pause of the ad is the client's;
  your fix is ready in the hours of step 8.
- Two shots show the fault: one record, two rows.

## Quality gate

Every touched file and frame range is listed; each re-render is probed
and audited, with the report; nothing is called fixed that was not
measured; the record is numbered.

## Failure modes

- Blurring or cropping the fault and re-posting.
- Swapping in the master only and forgetting the cuts, the ratios and
  the covers.
- Taking the attempt with a banner showing the same fault.
- Promising a platform's behaviour.

## Effort

15 minutes to list and class; the render clock as step 8.

## Choosing

- **Give the time of your own work**, never a platform's clock time.
- **One record, two rows** fits one fault in two shots.
- **Pause the ad** is the client's call and the client's action; the fix
  is ready in the hours of step 8.
- **A new file, not an edit of the live one**: the live film is
  superseded.
