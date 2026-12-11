# Framework: colour and print references

Verified: 2026-12-11

## When to use

Use it to write any colour statement in the guidelines, and any
print note in the hand-over. Never state a match; state a reference.

## Rules

1. Hex and RGB are for screen. CMYK values are a start for a
   printer's proof, never exact; name the output condition (a coated
   or an uncoated profile) when you give them.
2. Pantone: the libraries moved behind a paid subscription in 2022
   [S8], and without the licensed data we cannot compute a match.
   Write "nearest reference, to be confirmed against the printer's
   Pantone book". The price of access varied across sources
   [unverified]; quote none.
3. RAL: the digital library offers RGB and Lab values for screen
   design, not for measurement; binding samples are physical fan
   decks [S9]. Write the same reference line, confirmed with the sign
   maker.
4. A gradient mark needs a flat twin for one-colour print, vinyl,
   embroidery and favicons.
5. Contrast: every text and ground pair at WCAG AA or better, with the
   ratio stated; the kit refuses a pair below it.

## PDF/X in one paragraph

PDF/X-1a allows CMYK and spot colour and no transparency; X-3 adds
colour-managed content but no transparency; X-4 allows transparency
and needs an embedded output intent [S10]. Sources disagree on
details; read ISO 15930 before claiming conformance [unverified]. The
kit writes "marked PDF/X-3 through Ghostscript" with a named profile;
no validator has passed it and no claim of conformance is made. A
flat logo loses nothing in X-3. Inkscape's CMYK export has limits and
is not used here [S11].

## How

1. Take colours from the signed palette only.
2. Give CMYK from the kit's profile route with the output condition.
3. Add the reference lines for Pantone and RAL only where the client
   prints spot colour, vinyl or paint.
4. Send the printer's proof request in the hand-over: ask for a
   physical proof before a run.

## Worked mini-example

Sahaab Skin Clinic: teal `#0E6B6B`; CMYK start 85 30 45 20 on a
coated profile; Pantone "nearest reference, confirm on the book".

## Failure modes

- "Pantone 3282 C" written as if exact.
- CMYK taken from a screen conversion with no profile named.
- A one-colour print of a gradient mark that has no flat twin.
