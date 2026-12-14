# Framework: open desktop editors, Kdenlive, Shotcut and Olive

Verified: 2026-12-14

## When to use

Use it to decide whether a free editor can take a job, and how to hand it
work. Not run here: no editor window was opened (the container has no
display and the editors were not installed). Everything below is from the
makers' own pages and from the MLT engine that was run [unverified for
the windows themselves].

## What is known

- Kdenlive is a free, open source editor from KDE; its manual covers the
  project bin, timeline, monitors, proxies and rendering [S7608].
- Shotcut is a free editor from Meltytech, the maker of MLT; its
  tutorials cover transitions, filters, proxy editing, keyframes, text,
  voice-over, export, templates and track filters [S7609].
- Both sit on MLT, whose project format is XML of producers, playlists,
  tractors, filters and transitions [S7607]. That is why a program can
  write a project (see [scripted editing](scripted-editing.md)).
- Olive: its home page says "Olive will return" and links old downloads
  [S7610]. It is paused; do not plan a job on it.

## Rule, starting point, departure

Rule: before promising a deliverable from an open editor, test the
export on the three things the brief needs (the codec, the frame rate,
the Arabic title) with a ten-second project.
Starting point: Kdenlive for a multi-track cut with proxies; Shotcut for
a fast single-track job with filters; neither for colour-managed work.
When to depart: the client's seat asks for a project file from Resolve,
Premiere or Final Cut; those stay hand-over routes
([seats and routes](../../frameworks/nle-seats-and-routes.md));
the open editors do not
read their project files directly, so go through an EDL or XML
([interchange](interchange-reference.md)).
Trap: Arabic text. A title engine that cannot join letters shows broken
words in a window that looks fine; test it, and if it fails, make the
title as a still or in another tool
([Arabic titles](../../../video-editing/arabic-titles.md)).

## Choosing

- Kdenlive: fits a team with no licence budget and a multi-track cut;
  does not fit a job that must open in a client's Premiere project.
- Shotcut: fits a quick edit with filters; why not for long multi-track
  work: not tested here, so test it on the job's own clip first.
- A scripted route (MLT, MoviePy): fits repeated jobs; why not for one
  creative cut.
- Olive: nothing today; revisit when its site says it has returned.
