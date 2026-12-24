# Print depth: PDF/X, black, overprint and dot gain

Verified: 2026-12-14 (Wikipedia pages on PDF/X, overprinting, rich
black and dot gain read today; no ISO text and no UAE printer's spec
sheet read; nothing here was run in a RIP).

Use when: a print job is colour-critical or text-heavy, the printer's
spec names a PDF flavour or a profile, or a black looks muddy or weak.
Not for: the basic set-up, bleed and resolution numbers (see
[print basics](../../frameworks/print.md)); packaging and finishes (see
[packaging](../../frameworks/packaging-and-finishing.md)).

Map: the file flavour from "PDF/X flavours"; black from "Blacks";
overprint from "Overprint and knockout"; tone from "Dot gain";
the choice from "Choosing".

## PDF/X flavours

- PDF/X is a print subset of PDF, defined in ISO 15930; each part is
  one flavour, and a file carries one identification string saying
  which, so it conforms to one flavour only [S13200].
- PDF/X-1a (2001 on PDF 1.3, 2003 on PDF 1.4): fonts embedded, every
  image CMYK or spot, no live colour management [S13200].
- PDF/X-3 (2002, 2003): the same limits but calibrated RGB and
  CIELAB allowed with an ICC profile [S13200].
- PDF/X-4 (ISO 15930-7, 2008, PDF 1.6): colour-managed CMYK, grey, RGB
  and spot data, plus live transparency and optional content. The
  "p" level (X-4p) points to an external ICC profile for the output
  intent [S13200].
- PDF/X-5 (ISO 15930-8): X-4 plus external graphics; PDF/X-6
  (ISO 15930-9, 2020, on PDF 2.0): partial exchange. Both are rare at
  a UAE job printer [judgment]; send them only on request.
- Every flavour needs an output intent (the printing condition, for
  example a named standard profile) and the page boxes: MediaBox,
  TrimBox or ArtBox, and a BleedBox larger than trim and smaller than
  media [S13200]. A file with no TrimBox cannot be imposed.
- Forms, signatures, comments, sound and video are not allowed;
  annotations outside the BleedBox may pass [S13200].
- Rule: supply the flavour the printer names. Starting point: CMYK
  PDF/X-3 from our kit when the printer is silent (see print
  basics), X-4 when the job has
  live transparency or managed colour and the printer's RIP is known
  to take it. When to depart: a printer that asks for "PDF/X-4" by
  name gets X-4, whatever this pack prefers.
- Trap: "Press quality" preset is not PDF/X; validate the saved file
  in a preflight tool and read the identification string. Trap: an
  X-1a export flattens transparency in your tool's engine, not the
  printer's; look at drop shadows and soft masks on the flattened
  proof before sending.

## Blacks

- Rich black is black over the other inks, so it reads darker than
  K alone. A typical mix is 100K with 50 of each other ink; a cool
  black is about 70C 35M 40Y 100K and a warm black about 35C 60M 60Y
  100K [S13202].
- Ink limit: a rule of thumb is no more than 240 per cent coverage on
  normal paper, less on thin or picking paper [S13202]. Coated
  profiles often allow 300 per cent (see print basics). The printer's
  written figure for the stock wins over both; the difference is a
  trap, not a contradiction: 300 is the ceiling a profile permits,
  240 is the safe working figure when nobody has told you [judgment].
- Black text under 12 pt stays 100K alone; a rich black on small type
  puts four plates in register and fringes it (see print basics).
- Rich black earns its cost on large solids and backlit panels, where
  it blocks more light [S13202]. It adds ink and cost [S13202].
- Trap: "black" is not always 100K: in a CMYK document the swatch
  called black depends on the profile and the tool [S13202]. Read the
  values in the separations preview, not the swatch name.

## Overprint and knockout

- A knockout cuts a hole in the colours beneath; an overprint prints
  over them. PostScript knocks out by default, so layout programs
  special-case black text [S13201].
- Black text and thin lines over colour or photos are commonly set to
  overprint so a small misregistration shows no white halo; on a
  large area the colours beneath show through, so use a trap or a
  rich black instead [S13201].
- Trapping is the small overlap that hides misregistration between
  neighbouring flat colours [S13201]. A digital press with tight
  register needs little; a web press or a screen on cloth needs more.
  Ask the printer whether it traps in the RIP; if it does, do not
  trap by hand on top.
- Trap: overprint on white does nothing visible, and overprint on a
  spot with a "white" object removes the knockout and prints nothing.
  Turn on overprint preview and read the proof [judgment].
- Trap: a white text object set to overprint disappears. Never
  overprint white [judgment].

## Dot gain

- Dot gain is the growth of a halftone dot between the digital value
  and the printed dot: a 30 per cent dot that prints as 50 shows 20
  points of gain [S13203].
- Causes: ink spread under pressure, paper absorbency (uncoated takes
  more ink and shows more gain than coated), ink viscosity, rimming;
  optical gain from light scattering in the paper is a separate effect
  [S13203].
- Rule: do not hand-correct for it. The press profile (a FOGRA or
  similar characterisation) already carries the printer's gain curve.
  Convert with the printer's profile and let it correct; a manual
  curve on top darkens twice [judgment].
- Trap: a file prepared for coated proofs and run on uncoated paper
  prints darker and flatter. Ask the stock before converting, and ask
  for the proof on the job stock.
- Starting point: ask for a contract proof on the job stock for any
  photo-led brand job; read the mid-tones, where gain is largest
  [judgment].

## Choosing

- CMYK PDF/X-3 from our kit: a flyer, card or poster with a plain
  CMYK workflow and a printer who does not name a flavour. Misfit: a
  file with transparency effects you have not checked after
  flattening; use X-4 if the printer asks for it. X-1a only when the
  printer asks.
- X-4: a printer that asks for it, or a file where transparency and
  managed colour matter. Misfit: an unknown RIP; ask first.
- Rich black: a large dark solid on coated stock, backlit prints.
  Misfit: small type, uncoated stock, thin paper.
- Overprint black text: body copy and fine lines. Misfit: large
  black areas, which need trap or rich black.
- Hand-built trap: a flat-colour job on a press with loose register.
  Misfit: a digital press or any printer who traps in the RIP.

## Quality gate

Flavour named by the printer or stated in the cover note; the
identification string and boxes checked in preflight; blacks read
from the separations; ink total under the printer's written figure;
overprint preview looked at; proof on the job stock for colour work.
