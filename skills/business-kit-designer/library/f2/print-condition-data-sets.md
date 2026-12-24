# Print condition data sets: coated, uncoated, laminated, unknown

Verified: 2026-12-14 (ICC characterisation registry, ECI news page, ECI
offset-standards page, the ECI 2020 lamination supplement files, the
Fogra characterisation-data page and MediaStandard Print 2018 read
today; ISO 12647-2 and the Fogra data files themselves are paid or
were not opened, see "Not read").

Use when: a printer asks "which data set or profile", a job is
laminated or on uncoated paper, the stock is not yet known, or a kit
must be converted to CMYK once for several stocks. Not for: total ink
and spot inks (see [colour and proofs](colour-and-proofs.md)); the
stock choice (see [paper stocks](paper-stocks.md)).

Map: laminated names from "Laminated stock"; the table from "The
sets"; the choice from "Pick the set"; the proof strip from "Proof
control strip"; an open stock from "When the stock is unknown"; the
trap list from "Traps".

## Laminated stock: its own set, apart from the base set

Rule: laminated work has its own characterisation data, separate from
the base set the sheet was printed to [S40002]. Table:
- Base, unlaminated, coated: FOGRA39 (ISO Coated v2) or FOGRA51 (PSO
  Coated v3).
- Laminated, matt OPP film, FOGRA39 base: FOGRA49 (2012).
- Laminated, gloss OPP film, FOGRA39 base: FOGRA50 (2012).
- Laminated, matt OPP film, PSO Coated v3 (FOGRA51) base: FOGRA56;
  ECI profile file `PSO_Coated_v3_Matte_laminate.icc` [S40603].
- Laminated, gloss OPP film, PSO Coated v3 (FOGRA51) base: FOGRA57;
  ECI profile file `PSO_Coated_v3_Glossy_laminate.icc` [S40603].
The 2020 pair: ECI released "ECI Offset Profiles - Supplement 2020 -
Surface Finishing" on 30 October 2020 (download
`eci-offset-profiles_supplement2020-surface-finishing_v3b.zip`, 5 MB;
the download list calls it "PSO Coated v3, glossy and matte
lamination") [S40603]. Fogra lists FOGRA56 as "Sheet fed offset + Matte
OPP, 60/cm, PS 1/2 ... printing based on FOGRA51" and FOGRA57 as the
same with "Glossy OPP" [S40604]. The profile sheets say: matt film is
a typical OPP matt film of 15 μm with average opacity about 70%
(brightening ΔL* = 6 on the black solid); gloss film is a typical OPP
glossy film of 12 to 15 μm; tone value increase curve 2013-A; white
backing [S40603]. The files are `.icc` profiles (the data set file
sits inside each as `FOGRA56.txt` and `FOGRA57.txt`) beside two
`DeltaLAB_*.txt` correction tables and application notes [S40603].
Trap: FOGRA49 and FOGRA50 sit on FOGRA39; FOGRA56 and FOGRA57 sit on
FOGRA51. Never pair a FOGRA39 job with FOGRA56/57, or a PSO Coated v3
job with FOGRA49/50.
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
- Laminated work in one line: matt film, FOGRA49 (base FOGRA39) or
  FOGRA56 (base FOGRA51, PSO Coated v3); gloss film, FOGRA50 (base
  FOGRA39) or FOGRA57 (base FOGRA51) [S34403][S34404][S40603][S40604].
  Details in "Laminated work" below.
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
  [S34404]. For PSO Coated v3 prints ECI released, on 30 October 2020,
  FOGRA56 (matt) and FOGRA57 (gloss) and their profiles [S40603].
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
5. Two proofs, kept apart [S40603]: the Standard Proof (PSO Coated v3,
   FOGRA51) is what the press matches; a Finishing Proof on FOGRA56 or
   FOGRA57 shows the laminated result and is labelled "Finishing
   Proof, not for on-press colour matching". The printer prints to
   standard and adds no ink to make the bare sheet look right, or the
   darkening happens twice.
Choose: printer names ISO Coated v2 or FOGRA39: FOGRA49 (matt) or
FOGRA50 (gloss). Printer names PSO Coated v3 or FOGRA51: FOGRA56
(matt, `PSO_Coated_v3_Matte_laminate.icc`) or FOGRA57 (gloss,
`PSO_Coated_v3_Glossy_laminate.icc`) [S40603]. Printer names neither:
have the client ask, in writing, for the profile file name.

## Pick the set

1. Have the client ask the printer, in writing, for the data set or
   profile name for this stock and press. Done when the name is on the
   job sheet.
2. Written name wins. If the printer's page says only "coated" and
   names ISO Coated v2, that is FOGRA39; if it names PSO Coated v3,
   that is FOGRA51 [S34404].
3. Digital press or large-format inkjet: the registry rows above are
   for sheet-fed offset. The maker supplies a profile for their press
   and stock; use it, and print a swatch [judgment].
4. Laminated: convert for the laminate named, not for the bare sheet.
   Matt film is FOGRA49, gloss film FOGRA50 on a FOGRA39 base [S34403];
   on a PSO Coated v3 base matt is FOGRA56 and gloss FOGRA57, with the
   two ECI `*_laminate.icc` profiles [S40603].
   Reason: the film changes the colour of the print; a proof of the
   bare sheet will not match. Done when proof and film are the same.
5. Soft-touch, foil or spot UV: no data set was read for these; the
   base set applies and a wet proof or press check decides
   [judgment]. See [finishes](finishes-reference.md).
6. Convert once, in one place (see the colour framework), and keep
   the brand values beside the converted ones.

Worked case (invented): 500 matt-laminated folders for Najm Dental on
a 300 g/m2 coated board. Printer's sheet: "PSO Coated v3, matt film".
Set: FOGRA56, profile `PSO_Coated_v3_Matte_laminate.icc` (base
FOGRA51) [S40603]. Not FOGRA49, which is built on FOGRA39 [S34404],
unless the printer's sheet names ISO Coated v2. The proof is made with
the film's profile; the hand-off note carries both names.

## Proof control strip

Name: the Fogra Media Wedge CMYK, current version V3.0, also sold as
"Ugra/Fogra Media Wedge CMYK V3.0" with layouts V3.0 (patches 6 x 6
mm) and V3.0a (8.5 x 8 mm, with gaps) [S40606]. It holds 72 measuring
patches, each with a target value per printing condition, and its
layout is "fully compliant" with ISO 12647-7, the standard for proofs
made directly from digital data [S40606]. The aim values are Fogra's
"MediaWedge3 subsets" for each data set; the archive reads "FOGRA39
to FOGRA60", version V1.0, 27 January 2022 [S40604]. The wedge is
version 3.0; Ugra's shop lists it as the only product under "Colour
transformation", read 14 December 2026 [S40606].
When to print it: "A Fogra CMYK media wedge must be placed on every
contract proof print" [S40605]. The proof is then measured against the
subset of the data set it simulates (FOGRA51 for coated PSO v3,
FOGRA56 or FOGRA57 for a laminated job in the Finishing Proof)
[S40605][S40603]. A proof with no wedge and no measured report is a
layout proof (see [plan the book print](
../../playbooks/plan-the-book-print.md), step 10). The bvdm advises
the layout "V3.0a Proof" for scanning devices, patches 8.5 x 10.0 mm,
228.6 x 37.4 mm overall [S40605]. Say "carries the Media Wedge V3.0";
never claim the proof is certified.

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

ISO 12647-2 itself, ISO 12647-7 and the Fogra data files are paid or
were not opened [unverified]. The pack makes no claim about their
tolerances here. The ECI 2020 lamination supplement zip was opened
today (profile sheets and application notes); the `.icc` tags were not
loaded in a colour tool.
