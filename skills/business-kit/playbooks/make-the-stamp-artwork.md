# Playbook: make the stamp artwork

## Trigger

The client asks for company stamp or seal artwork, for a stamp maker or
for a document. The output is artwork only. It is not a stamp, not an
official seal, and not a signature. Making the physical stamp is
not included; the client orders it from a stamp maker.

## Inputs

A copy of the client's trade licence (required; no licence, no stamp).
The licence is taken for the invoice only (4gh); the company stamp is
the one exception that needs it (4hw). Also the client's existing
stamp if any (a clean scan or file), and the shape the client wants.

In the logo package the stamp starts after the client confirms the
logo. Before designing, ask for the trade licence copy. Take from it the
trade name in English and Arabic, the licence number and the emirate;
then ask the shape (round, oval, rectangular). Done when each value is
on the data sheet with status `confirmed by client`.

## What the client must give

The trade licence copy, the shape they want, and what the stamp maker
needs (ask the maker; the client names them).

## Steps

1. Ask why they want it and who will use it. Done when the answer is on
   the job note. The physical stamp comes from a stamp maker; whether an
   authority accepts a given stamp, and where, is the client's to
   confirm.
2. Take the wording from the sheet: the trade name in both languages,
   the licence number and the emirate, exactly as the licence states
   them. Done when each word is
   copied, not retyped from memory.
3. Draw vector artwork in one colour, round, oval or rectangular, with
   the name in both languages as the licence gives it, from the registered
   fonts, outlined after the
   Arabic is final. Never trace a photo of a stamp. Done when the SVG
   passes the brand kit's checks for clean paths.
4. Deliver two versions, a blue and a black, each as vector files
   (SVG and PDF) for a stamp maker. Name the blue as a spot colour only
   if the stamp maker asks. Done when all four files open and scale
   without loss.
5. Keep thin strokes thick enough: an Arabic ring text under 8 pt loses
   dots and joins in rubber or foil [judgment]. Done when a 1:1 proof at
   the smallest size reads.
6. Label the files: "artwork only, no legal effect". Done when the cover
   note says so in these words.
7. A digital stamp placed on a document is a design choice, not a
   signature; do not present it as one. Done when the hand-off note says
   so.

## Decision points

- Client says an authority requires a registered stamp: record it as the
  client's own step; do not state or imply a rule.
- Stamp wording differs from the licence: ask the client; do not
  reconcile it yourself.
- Client wants a signature image: refuse it as a kit item; a signature is
  the signer's own act and not artwork we make.
- National emblem or a ruler's image in a seal: `compliance` first.

## Quality gate

Vector only; wording matches the sheet; both languages present; no claim
of legal effect anywhere; Arabic through the Arabic gate (4me).

## Output

SVG and PDF stamp artwork in `design-deliverable`, with the cover note.

## Failure modes

- Artwork redrawn from a scan with a changed spelling.
- A stamp artwork placed on a contract by the agency; never do this.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Effort

Two hours, plus the client's confirmation of wording.

## Choosing

- Blue and black vector artwork: a stamp maker's order. Misfit: a request for a
  digital seal on a contract; that is a signing act, not artwork.
- Round, oval or rectangular by the existing stamp: a replacement. Misfit:
  a new shape chosen for looks, which the client confirms first.
- Spot colour: only on a maker's request. Misfit: a one-ink rubber
  stamp, which the maker inks from the blue or the black file.
