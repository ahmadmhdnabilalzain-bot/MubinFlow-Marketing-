# Playbook: make the presentation and pitch deck

Verified: 2026-12-14 (Microsoft PowerPoint help read today).

## Trigger

The kit list has a deck: the presentation of the logo service, a pitch
or a tender presentation. Build it from the signed data sheet.

## Inputs

Signed data sheet, approved copy and pictures, identity files, the
language decision, where the deck will be shown.

## What the client must give

- the confirmed logo;
- what the business does, and its services (one to twelve), with the
  people to show and any pictures of work;
- the languages wanted: English, Arabic or both.

It is delivered as PowerPoint in each language.

## Steps

1. Choose the length: 10 to 20 slides from one master [judgment]. Done
   when the slide list is agreed and each slide has one message.
   Type: projected to a room, body at least 28 pt; read on screen or
   sent as a PDF, body 24 pt and nothing under 18 pt.
2. Build the master with named layouts: section, text, two columns,
   image, quote, figures, team, contact. Real placeholders, not text
   boxes. Done when a new slide from each layout needs no manual fix.
3. Language: two decks, or one deck with a language per slide pair;
   decide with the client. An Arabic master is built right to left, with
   placeholders right-aligned, not a flipped copy
   ([bilingual options](../frameworks/bilingual-options.md)). Done
   when each language has its own master.
4. Fonts: use the registered fonts and embed them or give the client the
   files and licences. A missing font silently changes the layout. Done
   when the deck opens on a machine without the fonts and holds.
5. Figures: each carries a year and a source the client can show; charts
   follow the data and are never mirrored. Done when no number lacks a
   source line.
6. Give each slide one point and put the strongest proof on its own
   slide; treat every picture the same way (one crop, one colour, one
   background). Done when the thumbnails read as one set.
7. Speaker notes only if the client asks; if included, the client's
   words. Done when notes match the slide.
8. Write the PPTX with the writer package; set direction per paragraph
   for Arabic. Test in PowerPoint and Google Slides where either can be
   opened. Done when the Arabic slide keeps order, joins and alignment in
   each app opened, and any other is noted "not checked in <app>".
9. Export a PDF for sending, under the client's mail limit. Done when the
   PDF matches the PPTX slide by slide.
10. Google Slides copy only by import of the PPTX into the client's own
   Drive, with access they grant through the secure form; never ask for
   a password. Converted decks lose some effects, fonts and
   right-to-left details; open the copy and check the Arabic slide. Done
   when the check is on file.

## Decision points

- Client wants animation: keep it to simple builds; complex motion is a
  motion job, not a kit item.
- Template reuse: a client may ask to add slides; the layouts must allow
  it without breaking; test by adding five slides.
- Embedded video: link, do not embed, unless the client holds the file
  rights and size allows.

## Quality gate

Master has named layouts; fonts hold; Arabic slides read right to left;
every figure sourced; PDF equals PPTX.

## Output

PPTX, PDF, the font files with licences, in `design-deliverable`.

## Failure modes

- A deck built as a stack of pictures; no one can edit it.
- Text overflow after the client types longer Arabic; set autofit rules
  and test with the longest line.

## Effort

One to two days for 15 slides in one language; the second language adds
about half.

## Choosing

- One deck per language: a pitch for two audiences. Misfit: a
  bilingual room, which takes one deck with paired slides.
- Master with named layouts: any deck staff will extend. Misfit: a
  one-off pitch built once.
- PPTX with PDF: sending and presenting. Misfit: Google Slides only,
  where the converted copy needs the Arabic slide checked.
- Linked video: a large or licensed file. Misfit: a short clip the
  client owns and needs offline.

## Sourced figures and traps

- PowerPoint offers Standard 4:3, Widescreen 16:9 and Custom; 16:9 is
  the default for a new presentation, and a size change applies to
  that file only [S17200]. Set 16:9 in the master first; resizing
  later scales the layouts and can break the Arabic text boxes.
- Trap: a 4:3 projector at the client's venue; ask before building,
  because the change after layouts exist is a rebuild.
- Contrast on a projector: text at 4.5:1 or more, large text 3:1
  [S7905]; projectors lower real contrast, so aim above the floor.
