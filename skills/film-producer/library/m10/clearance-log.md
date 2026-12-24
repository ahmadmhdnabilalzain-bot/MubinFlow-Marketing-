# Clearance log: every third-party thing in the film

Verified: 2026-12-14. Topic T65. Rules of clearance are in the

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

compliance pack (ip-and-likeness.md, licence-record.md,
music-and-broadcast-rights.md); music is in
`playbooks/clear-a-track.md`. This file is the producer's log and the
two passes that fill it. A log is a record, not a legal opinion; the
client's adviser confirms any doubtful item. [judgment]

## What goes in

Anything a viewer can see or hear that someone else made or owns:

- a **location** (a building, a landmark, a shop interior, a private
  home) and the permit for it;
- a **trademark or logo** on a product, a sign, a screen or clothing;
- **artwork** on a wall, a poster, a book cover, a tattoo, a mural;
- a **person** and their release; a **voice** and its terms;
- **music**, a **sound effect**, **supplied footage**, a **font**;
- a **generated asset** with the tool, the date and the terms in force
  on that date (see [chain of title](chain-of-title.md)).

## The columns

Item id; what; where (timecode in and out); kind; owner or grantor;
document reference; scope (territory, media, term); expiry; status
(open, cleared, replaced, dropped); who cleared and on what date.

## Two passes

1. **Script pass.** Read the script and the shot list. List every
   location, product, sign and sound. Mark each as clear-to-ask, avoid
   or replace now. This costs minutes.
2. **Lock pass.** On the locked picture, watch at full size with the
   sound up, with the cut list beside. Add what appeared that nobody
   planned: a brand on a cup, a poster at the back, a song from a shop.
   Each new item is cleared, replaced (blur, re-light, regenerate,
   recut) or dropped.

Generated images can hold a stray logo, a mural or lettering; treat
them as third-party until looked at.

## Rule of the log

No film is released with an open item. A replaced item is logged with
the method, so the cut note and the log agree.

## Check the log with the script

`scripts/clearance-log-check.mjs log.json 2027-03-31` reads a JSON
list of rows and a campaign end date. It flags a row with no document,
a scope that omits UAE, a term that ends before the campaign, an open
status, and a row with no timecode. A pass means the log is complete,
not that the clearances are good. [judgment]

## Trap

Logging only what the script named. The lock pass is where the risk is.

## Choosing

- **A log per film** fits a brand film or ad with many items; the
  default.
- **A shared register** fits a series with repeated locations; log the
  recurring item once and cite it.
- **A lawyer's clearance report** fits a feature or a sensitive brand
  claim; needs the owner and the client's adviser.
- **No log** fits no brief; a one-shot social clip still has one line.
