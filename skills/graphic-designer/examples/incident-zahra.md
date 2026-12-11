# Example: fault on live assets (Zahra Furnishings, invented)

Playbook: `playbooks/incident-response.md`.

## Report

10:05, the account lead: the Arabic headline on one story shows
separate letters. The client's authorised user is unreachable until
14:00. The scheduler holds 26 assets for a weekend sale: 10 stories,
8 feed posts, 6 web banners, 2 lift-lobby screens (15-second slots).

## Cause (10:20)

Export log: the Arabic face fell back to a system face on the export
machine from the 4th export onward. Every Arabic file made after that
is suspect. The signed deck says "AED 349"; the log shows the feed
template was copied from a past sale.

## Audit table (extract, 10:20 to 11:00)

| Asset | Place | Lang | State | Arabic shaped | Price shown | Signed |
|---|---|---|---|---|---|---|
| Story 03 | IG story | AR | queued | No | none | none |
| Story 07 | IG story | EN | queued | n/a | none | none |
| Feed 02 | IG feed | AR | live | No | AED 399 | AED 349 |
| Feed 05 | IG feed | EN | queued | n/a | AED 399 | AED 349 |
| Banner 01 | web | AR | live | No | AED 399 | AED 349 |
| Lobby 01 | screen | AR | live | No | none | none |

Result: 18 files with unshaped Arabic; 14 files (8 feed, 6 banners)
with AED 399. The second error was not in the report.

## Order of work

1. 10:30 price claim error to `compliance` and the account lead, in
   writing, with the 14 files listed. Hold request for queued files.
2. 10:40 to 11:40 relink price and copy from the deck by token; embed
   the licensed face; new versions v2; old files marked SUPERSEDED.
3. Greatest reach next: the two live feed posts and the web banners
   (price), then the live stories (Arabic), then queued files.
4. 11:40 to 12:30 proof: OCR read-back and shaping check on all 18
   Arabic files; text extraction on the 14 price files; each file
   looked at at placement size (stories at 360 px wide).

## Hand-over (12:45)

Files and table to the client's authorised user for release, and to
Social Media, PPC and Web Developer to swap once released. The lobby
screens: the screen operator swaps by order; the time is Not known.

## Note to the client (12:45)

"Two faults found in the weekend sale files. 1: on 18 Arabic files the
letters do not join. 2: 14 files show AED 399; your price list says
AED 349. Corrected files are ready and checked file by file. We need
your release before anything is swapped; the earlier the better, as
two feed posts and the web banners are live. We do not yet know how
long the lobby screens take to change. We will update you as each
channel confirms."

## Cause and prevention

Cause: font fallback on the export machine; an old template carried
the old price. Prevention: font preflight that fails the export; price
token from the deck; an automated read of every export against the deck.

## Not known

Hours the wrong price was live; who saw it; lobby swap time; whether
the client wants a public correction (their decision).
