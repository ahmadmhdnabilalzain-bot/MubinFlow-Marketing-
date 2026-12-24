# Framework: colour and print references

Verified: 2026-12-14

## When to use

Use it to write any colour statement in the guidelines, and any
print note in the hand-over. Never state a match; state a reference.

## Rules

1. Hex and RGB are for screen. CMYK values are a start for a
   printer's proof, never exact; name the output condition (a coated
   or an uncoated profile) when you give them.
2. Pantone: the libraries moved behind a paid subscription in 2022 [S8], and
   without the licensed data we cannot compute a match. Write "nearest Pantone
   reference, confirm on the swatch book". The price of access varied across
   sources
   [unverified]; quote none.
3. RAL: the digital library offers RGB and Lab values for screen
   design, not for measurement; binding samples are physical fan
   decks [S9]. Write the same reference line, confirmed with the sign
   maker.
4. A gradient mark needs a flat twin for one-colour print, vinyl,
   embroidery and favicons.
5. Contrast: every text and ground pair at WCAG AA or better, with the
   ratio stated; the kit refuses a pair below it.

## One brand colour on vinyl

A hex is a screen colour and cannot specify a film [judgment].
1. Name the film: maker, series, colour number, finish. The client
   signs a physical swatch of that film; the hex is the screen
   reference only.
2. A van wrap printed on wrap film and a shopfront cut from coloured
   vinyl are two materials: print the spot on the wrap film, get a
   printed swatch from the wrap printer, and set it beside the cut
   swatch in daylight and under shop light. One signed swatch governs
   both. Done when each maker holds that swatch.
3. The spec states the minimum stroke the cutter can weed and the
   gap between letters, both from the sign maker [unverified].

## Spot to process (CMYK) matching

1. The spot is the master. The client asks its printer for the CMYK build for
   that spot on that stock and press, and for a warning where the
   spot lies outside what the process can reach.
2. Write a tolerance and how it is measured, as a delta E against the
   signed proof on the job stock; the printer's own figure stands
   if it is lower. No ratio of "how much of Pantone CMYK can match"
   is quoted: none was read from a primary source [unverified].
3. If it cannot be reached, the client chooses in writing: shift the
   process colour toward the sample, or print the spot.

## PDF/X in one paragraph

PDF/X-1a allows CMYK and spot colour and no transparency; X-3 adds
colour-managed content but no transparency; X-4 allows transparency
and needs an embedded output intent [S10]. Sources disagree on
details; read ISO 15930 before claiming conformance [unverified]. The
kit writes "marked PDF/X-3 through Ghostscript" with a named profile;
no validator has passed it and no claim of conformance is made. A
flat logo loses nothing in X-3. Inkscape's CMYK export has limits and
is not used here [S11].

## Reading attempts, 14 Dec 2026

The PDF Association page on the PDF/X standards refused the fetch
(403), so the paragraph above stays as dated at the first read and
carries its warning: read ISO 15930 before claiming anything.

## Choosing

- Hex and RGB only: fits a screen-only brand. Does not fit anything
  printed; why not: a screen colour specifies no ink.
- CMYK start plus a printer's proof: fits packaging, flyers and
  stationery. Near alternative, a spot colour: fits one or two
  colours on a long run or a sign, when the client signs a swatch;
  why not by default, it adds a plate and a paid library.
- A named film swatch: fits vinyl, wraps and signs. Why not a hex:
  a hex cannot specify a film.
- Flat twin of a gradient: fits any gradient mark that goes to
  vinyl, embroidery or a favicon.

## How

1. Take colours from the signed palette only.
2. Give CMYK from the kit's profile route with the output condition.
3. Give every colour its nearest Pantone reference, labelled "confirm
   on the swatch book". Add the RAL reference line only where the
   client prints vinyl or paint.
4. Send the printer's proof request in the hand-over: ask for a
   physical proof before a run.

## Worked mini-example

Sahaab Skin Clinic: teal `#0E6B6B`; CMYK start 85 30 45 20 on a
coated profile; Pantone "nearest reference, confirm on the book".

## Failure modes

- "Pantone 3282 C" written as if exact.
- CMYK taken from a screen conversion with no profile named.
- A one-colour print of a gradient mark that has no flat twin.
