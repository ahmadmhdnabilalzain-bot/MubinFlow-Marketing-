# Alternatives rejected: recording the choice in the grade pass

Verified: 2026-12-14

When you need X, read from the line of Y:
- What counts as a choice worth recording: "What to record".
- The record's shape and a worked entry: "The record".
- How to prove a rejection with a number: "Evidence".
- When a rejection stops holding: "Reopening".
- Which level of record fits which brief: "Choosing".

## When to use

Use it whenever the grade pass names a look, a route, a LUT or a tool.
The grade-pass template holds the look and its reason, and its
"Rejected alternatives" field under "Look"
(`../../templates/grade-pass.md`); this file says how to fill that field:
the record of what was considered and refused, so a reviewer, a client
or the next colourist can see why, and does not re-propose the same
thing. It follows
the pack's "Choosing" rule: a method is chosen for a kind of brief, and
the others are named with the reason they do not fit. The record
goes in the "Rejected alternatives" field of the "Look" block, at most
five entries; both worked examples carry one.

## What to record

Record a rejection when one of these is true:
- a client or reviewer asked for it and it was refused;
- two routes were measured and one lost (engine, LUT size, tone-map
  operator, noise reduction);
- an option that is the common default was not used;
- a paid tool was left out (name it "needs the owner").
Do not record every dead end of a session. Rule: at most five entries
per pass [judgment]; if there are more, the pass is hiding a weak
decision.
Trap: logging a rejection with no reason ("not used"). The reason is
the content.

## The record

One line per entry, in this order: Chosen; Rejected; Why; Evidence;
Reopen if. Worked entry (fictional Rimal Roastery, a capsule launch
film; figures marked ran here are from this session):

    Chosen: curves lift of the mid (0.5 to 0.6), ends held.
    Rejected: eq brightness +0.1.
    Why: it lifts the floor and pushes white past legal.
    Evidence: black 16 to 41, white 235 to 255 (ran here; see
      ffmpeg-colour-filters.md); the curve kept 16 and 235.
    Reopen if: the delivery is full range with no legal limit.

Starting point: the Evidence cell holds a measured number, a file name
or a source id. "Looked better" is not evidence for a number-judged
grade; where a client's opinion decided it, say so and name the note.
Trap: an Evidence cell that cites a source for something the source
does not say. Re-read before you write.

## Evidence

- Two routes, one number: run both on the same frame and quote the
  codes (`measure-in-code.md`).
- A limit: quote the standard or the platform's own page, with its id.
- A cost: quote the vendor page and the date it was read; any spend
  goes to the owner and is never assumed.
- A taste decision: say whose it was (the brief, the brand guide, the
  client's note); do not dress taste as measurement.

## Reopening

Each entry carries "Reopen if". A rejection stops holding when the
condition happens: a new delivery spec, a screen change, an edition
upgrade, a new tool version. Rule: when a new pass is made from an old
one, read every "Reopen if" and answer it in one line. Trap: carrying a
rejection forward after its reason is gone (for example, Studio
noise reduction refused for cost after the owner buys Studio).

## Choosing

- A short social film with one look: two or three entries under the
  Look. Not a table: a table is weight the brief did not ask for.
- A film with a route decision (HDR or SDR, engine, LUT or CDL): one
  entry per decision, each with a number. Not a paragraph.
- A series: entries once at series level and a pointer from each
  film. Not repeated per film: they drift apart.
- A client who disputes a look: the entry plus the reference frames.
  Not a fresh argument: the record is the reply.
- Not for: faults a grade cannot cure; those go under "Open issues".
