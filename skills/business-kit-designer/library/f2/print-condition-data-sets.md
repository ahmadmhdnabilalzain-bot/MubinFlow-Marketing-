# Print condition data sets: coated, uncoated, laminated, unknown

Verified: 2026-12-14 (ICC characterisation registry, ECI news page, ECI
offset-standards page and ECI working-colour-spaces page read today;
ISO 12647-2 and the Fogra data files themselves are paid or were not
opened, see "Not read").

Use when: a printer asks "which data set or profile", a job is
laminated or on uncoated paper, the stock is not yet known, or a kit
must be converted to CMYK once for several stocks. Not for: total ink
and spot inks (see [colour and proofs](colour-and-proofs.md)); the
stock choice (see [paper stocks](paper-stocks.md)).

Map: the table from "The sets"; the choice from "Pick the set"; an
open stock from "When the stock is unknown"; the trap list from
"Traps".

## Laminated stock: its own set, apart from the base set

Rule: laminated work has its own characterisation data, separate from
the base set the sheet was printed to [S40002]. Table:
- Base, unlaminated, coated: FOGRA39 (ISO Coated v2) or FOGRA51 (PSO
  Coated v3).
- Laminated, matt OPP film: FOGRA49, built on FOGRA39.
- Laminated, gloss OPP film: FOGRA50, built on FOGRA39.
- PSO Coated v3 with film: "ECI Offset Profiles - Supplement 2020 -
  Surface Finishing" (30 October 2020).
ECI, 2012: "FOGRA49 and FOGRA50 cover standardized offset printing
based on FOGRA39 with additional surface finishing namely matt and
glossy laminated sheet-fed offset prints using OPP films." The
printer still aims at the unlaminated base: "it is not meaningful to
use measurements on laminated prints for process control." The job
sheet names both: the base set for the press, the laminated set for
the proof [S40002]. Varnish has no set of its own (see below).

## The sets

A characterisation data set is the measured colour of a printing
condition; an ICC profile is built from one [S34403]. The registry
rows that matter for a UAE sheet-fed offset kit [S34403][S34404]:
- Laminated work in one line: matt film, FOGRA49; gloss film, FOGRA50
  (base FOGRA39); for a PSO Coated v3 job, the ECI Supplement 2020
  profiles [S34403][S34404][S38305]. Details in "Laminated work" below.
- Coated, premium: FOGRA51, premium coated 115 g/m2. It is ISO
  12647-2:2013 printing condition 1; ECI's profile is PSO Coated v3.
- Coated, older: FOGRA39, gloss or matt coated 115 g/m2 (ISO Coated
  v2 and its relatives). Still named in many printers' sheets.
- Coated, another row: FOGRA43, gloss or matt coated 115 g/m2.
- Uncoated: FOGRA52, uncoated white, 120 g/m2, wood-free; ISO 12647-2:2013
  printing condition 5; ECI's profile is PSO Uncoated v3. Older
  uncoated rows: FOGRA47 and FOGRA44, uncoated white 115 g/m2.
- Laminated: FOGRA49 is matt laminated and FOGRA50 gloss laminated,
  both gloss or matt coated 115 g/m2 with OPP film, built on FOGRA39
  [S34404]. For PSO Coated v3 prints ECI released, in October 2020, a
  supplement of profiles for matt and glossy lamination [S34404].
- Super-calendered and web: FOGRA54 (SC uncoated), FOGRA40 (SC 60
  g/m2), FOGRA45 and FOGRA46 (LWC), FOGRA48 (improved newsprint):
  not kit stock; named so you recognise a wrong request [S34403].
- Media-neutral exchange: FOGRA53, a large-gamut exchange space, in the
  ICC registry [S34403]. ECI's `eciCMYK` profile (FOGRA53, with
  device-link profiles to PSO Coated v3 and PSO Uncoated v3) has a
  successor, `eciCMYK v2` on FOGRA59 (5 July 2021): same gamut, better
  grey balance [S34404][S38306]. The registry page read today lists
  FOGRA53 only [S34403]; name the exact profile file on the job sheet.
- Other processes in the registry (flexo labels, PVC, cardboard) have
  their own rows [S34403]: ask the maker, do not borrow a sheet-fed
  set.

## Laminated work

Facts [S38305]:
1. FOGRA49 (matt) and FOGRA50 (gloss) are the FOGRA39 data with the
   colour change of OPP film lamination applied; they are built from
   ECI test prints on several papers, films and machines.
2. The average matt film in FOGRA49 lifts solid black by dL* = 6. A
   clearer film lightens less, a more matt one more; classify a film by
   measuring solid black before and after on the same patch.
3. The printer keeps the aim values of the unlaminated print: measure
   and run process control on the sheet before film, never on the
   laminated print.
4. Varnish and UV varnish have no standard FOGRA set. UV varnish has
   about half the effect of film, so FOGRA49 or FOGRA50 gives only a
   rough estimate; for high-quality varnished work get individual data
   from the printer.
Choose: printer names ISO Coated v2 or FOGRA39: FOGRA49 or FOGRA50 by
film. Printer names PSO Coated v3 or FOGRA51: the ECI Supplement 2020
profile for that film (released 30 October 2020) [S34404]. Printer
names neither: ask, in writing, for the profile file name.

## Pick the set

1. Ask the printer, in writing, for the data set or profile name for
   this stock and press. Done when the name is on the job sheet.
2. Written name wins. If the printer's page says only "coated" and
   names ISO Coated v2, that is FOGRA39; if it names PSO Coated v3,
   that is FOGRA51 [S34404].
3. Digital press or large-format inkjet: the registry rows above are
   for sheet-fed offset. The maker supplies a profile for their press
   and stock; use it, and print a swatch [judgment].
4. Laminated: convert for the laminate named, not for the bare sheet.
   Matt film is FOGRA49, gloss film FOGRA50 [S34403]; for a PSO Coated
   v3 workflow use the ECI lamination supplement profiles [S34404].
   Reason: the film changes the colour of the print; a proof of the
   bare sheet will not match. Done when proof and film are the same.
5. Soft-touch, foil or spot UV: no data set was read for these; the
   base set applies and a wet proof or press check decides
   [judgment]. See [finishes](finishes-reference.md).
6. Convert once, in one place (see the colour framework), and keep
   the brand values beside the converted ones.

Worked case (invented): 500 matt-laminated folders for Najm Dental on
a 300 g/m2 coated board. Printer's sheet: "PSO Coated v3, matt film".
Set: the ECI matt lamination profile for PSO Coated v3 (base FOGRA51).
Not FOGRA49, which is built on FOGRA39 [S34404], unless the printer's
sheet names ISO Coated v2. The proof is made with the film's profile;
the hand-off note carries both names.

## When the stock is unknown

The stock is unknown when the client has not chosen, the printer has
not quoted, or the job goes to two printers.
1. Do not convert to a printing condition yet. Keep the artwork in the
   brand's own colour values and the signed master, and write
   "conversion pending stock" on the hand-off [judgment].
2. If layout and proofs must go ahead, use a stated assumption: FOGRA51
   for a coated job, FOGRA52 for an uncoated one, because those are
   the 2013 printing conditions 1 and 5 [S34404]. Write the assumption
   and the date on the proof. Done when no proof is read as colour
   approval.
3. If the same files go to a coated and an uncoated stock, ask for two
   conversions from the master, one per set; or hold the master in a
   media-neutral exchange space (FOGRA53, `eciCMYK`) and convert with
   the device-link profiles per stock [S34403][S34404]. Never convert
   a coated result again for uncoated paper.
4. Unknown laminate: treat as bare sheet for layout, and flag that a
   film changes colour; require a proof with the film before approval.
5. Brand-critical colour on an unknown stock: a spot colour, with the
   conversion decided when the stock is named (see [colour and
   proofs](colour-and-proofs.md)).

## Traps

- FOGRA numbers are not interchangeable with profile names: PSO Coated
  v3 is built on FOGRA51 [S34404]; ISO Coated v2 on FOGRA39 (the
  pack's colour framework cites the profile page [S5205]).
- A data set row in the registry carries a paper weight (115 g/m2 or
  120 g/m2); a very different stock is outside it [S34403].
- The registry lists data sets, not profiles: more than one profile
  can come from one set, with different black generation [S34403].
  Ask for the profile file name, not only the FOGRA number.
- A printer's "unknown" may mean they have not asked their press: ask
  again with the stock name and the film.

## Not read

ISO 12647-2 itself, ISO 12647-7 and the Fogra data files and Media
Standard Print are paid or were not opened [unverified]. The pack makes
no claim about their tolerances here. The ECI lamination supplement
page behind "click here" was not opened; only the news line was read.
