# DESIGN.md: how the web developer reads and keeps one

A DESIGN.md is a plain note that says what a site may look like:
colours, type, spacing, corners, motion, and what to avoid. An agent
that builds the site reads it first, so the site cannot drift from
the brand. The convention is public (VoltAgent/awesome-design-md,
MIT, [S11]); we took the idea of one readable file and wrote our own
sections. We never copy another brand's file: each describes a brand
that is not our client.

## Where ours comes from

`designMd(identity)` in `packages/brand-kit` writes it from the
signed identity decision, so it cannot disagree with the logo kit. It
carries colour roles, approved text and ground pairs (each read by
WCAG 2.x and APCA), type, spacing, radius, motion, and do and don't.
Same identity in, same text out. It is a measured description, not a
claim of compliance.

## Reading it before a build

1. Read it whole before any code. Anything it does not list is not
   approved: ask the lead rather than invent a colour or a font.
2. Turn it into tokens first (colour, space, radius, motion), then
   build pages from the tokens only.
3. Check every text colour against the approved pairs. A pair that is
   not listed, or is marked as failing, is not used.
4. Where the note says type is not chosen, stop and ask. A guessed
   pairing becomes the client's brand by accident.
5. Build the right-to-left form from the same note: mirrored layout,
   the Arabic type it names, never split by letter.

## Keeping it true

- The identity decision is the one source. Change it there and write
  the file again; never edit the output by hand.
- Write it again whenever the palette, type or a pair changes, and
  say so in the hand-off so the site is rebuilt from the new file.
- Keep it in the client's repository root next to the site, so any
  later agent finds it first.
- Review the diff of the file, not just the site: a colour that
  entered the file is a brand decision: trace it to the identity
  decision or remove it [judgment].

## What a good one is not

It is not a mood board, a copy deck or a list of effects. Technique
lives in the other files of this library; this file only says what
the client's brand permits.
