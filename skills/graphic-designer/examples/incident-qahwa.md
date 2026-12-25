# Example: fault on live assets (Bayt Al Qahwa, invented)

Playbook: `playbooks/incident-response.md`.

## Report

14:10, the account lead: the Arabic headline on a web banner has gaps
between the letters. The client's authorised user is in a meeting until
16:30. The files out: 6 stories, 6 feed posts, 5 web banners, 3 roadside
screen files the client runs (8-second slots), 6 WhatsApp images, and 2 A5
flyer batches already at the printer: 28 assets for a launch week.

## Cause (14:25)

Export log: template v3 carries +20 tracking on every Arabic text style,
set on Monday. Every Arabic file made on v3 has the letters pulled apart.
The signed deck says "AED 59" and a licence line "Licence no. 4471-C";
the log shows the web banners were exported from a v2 file.

## Scope table (method: a row per signed token; three counts)

| Token | Signed | Carry | Right | Wrong | Not known |
|---|---|---|---|---|---|
| Arabic | joined | 22 | 0 | 22 | 0 |
| Price | AED 59 | 17 | 11 | 6 | 0 |
| Licence | 4471-C | 7 | 0 | 5 | 2 |

Result: 22 files with spaced Arabic; 6 with the wrong price; 5 banners
missing the licence line; the 2 flyer batches Not known until the
printer's proof is read. The second and third errors were not in the
report.

## Order of work

1. 14:35 first, the hold request for queued files, sent to each channel
   owner as an urgent `stop-rule` escalation. Then the price claim
   error and the missing licence line to `compliance` and the account
   lead, in writing, with the files listed. The account lead asks the
   client to have the printer hold the flyer batches; nobody of ours
   calls the printer.
2. 14:45 to 15:45 relink price, licence line and copy from the deck by
   token; remove the tracking; embed the licensed face; new versions v4;
   old files marked SUPERSEDED.
3. Greatest reach next: the live banners (licence), the screens (Arabic),
   the feed posts, then the WhatsApp images and queued files.
4. 15:45 to 16:25 proof: OCR read-back and shaping check on all 22 Arabic
   files; text extraction on the price and licence files; each file
   looked at at placement size (stories at 360 px wide).

## Hand-over (16:30)

Files and table to the client's authorised user for release, and to
Social Media, PPC and Web Developer to swap once released. The screens
by the screen operator; the printed flyers by the printer: reprint time
and cost are Not known until the printer answers.

## Note for the account manager to send (16:30)

"Three faults found in launch-week files. 1: on 22 Arabic files the
letters are spaced apart. 2: 6 WhatsApp images show AED 69; your list
says AED 59. 3: 5 web banners lack the licence line. Corrected files are
ready and checked file by file. We need your release before anything is
swapped; two flyer batches are already at the printer. We do not yet
know the reprint time. We will update you as each channel confirms."

## Cause and prevention

Cause: a tracking value in the Arabic text styles of template v3, and a
banner built from an old file. Prevention: Arabic styles locked to
tracking 0 in the template; price and licence tokens from the deck; an
automated read of every export against the deck.

## Not known

Hours the wrong price was live; who saw it; the flyers' state; the
reprint time and cost; whether the client wants a public correction.
