# Delivery limits: broadcast range, LED walls, print, text contrast

Verified: 2026-12-14

When you need X, read from the line of Y:
- The legal levels for a TV master and how to measure them: "Broadcast".
- What changes for an LED wall or outdoor screen: "LED and outdoor".
- Why print never matches the screen and what to do: "Print".
- Whether title text will read on the picture: "Text contrast".
- Which limit applies to which brief: "Choosing".

## When to use

Use at the last step before a master leaves, and when a client names a
screen (a channel, a mall wall, a roadside LED, a brochure). The
measures behind the pack's tolerances are `../../frameworks/measures-
and-tolerances.md`; masters are `../../frameworks/masters-and-spec.md`;
outdoor screens are `../../../out-of-home/SKILL.md`.

## Broadcast

EBU R 103 gives code values for the nominal video range, a wider
"preferred" range and the total range that a signal must not exceed
[S7020]:
- 8-bit: nominal 16 to 235, preferred 5 to 246, total 1 to 254.
- 10-bit: nominal 64 to 940, preferred 20 to 984, total 4 to 1019.
- 12-bit: nominal 256 to 3760, preferred 80 to 3936.

Rules from the same document [S7020]: graded, finished material should
follow the nominal limits closely; signals outside the preferred range
are out-of-gamut and a meter should flag them only after more than 1%
of the image is affected; measure through a filter (quarter-band
horizontally with 1-2-3-4-3-2-1 over 16, half-band vertically with
1-2-1 over 4) so noise and transient overshoot are not counted; excluded
are values outside the active picture. Gamut "legalisers" can add
artefacts worse than the error and should run last, if at all [S7020].

Which channel's own delivery sheet applies is the channel's call; the
agency asks for it and does not guess it. No public UAE channel sheet
was read for this file.

Measure here with FFmpeg's `signalstats` (the `stat=brng` option marks
pixels outside legal broadcast range; the doc does not state the unit)
[S7013]:

    ffmpeg -i master.mp4 -vf "signalstats=stat=brng,\
    metadata=print:file=-" -f null - | grep -E "BRNG|YMIN|YMAX"

Ran here: a tagged 8-bit limited-range test clip reported YMIN 24, YMAX
218 and BRNG 0.0156; the same picture converted to full range reported
YMIN 3, YMAX 236 and BRNG 0.643, forty-one times higher. A rise like
that after a conversion step is the sign of a range mistake
(`container-tags.md`). `ffprobe` can print the same values per frame
[S7013][S7029].

Start: aim for nothing in the total range's outer codes, under 1% in
the preferred range, and no more than a handful of frames in the
nominal-to-preferred band [S7020][judgment]. Depart when: the channel
sheet is stricter or looser; then it wins and is quoted in the pass.

Trap: legalising with a clipper before the final grade is done; clip
only after every change.

## LED and outdoor

- Levels: outdoor LED displays reach about 5000 nits and virtual
  production wall panels about 1600 nits, against 100 nits for an SDR
  reference [S7010]. A wall is not a monitor; it is judged by its own
  content.
- Rule: grade the wall version separately (`variants-and-same-day.md`
  in `../../playbooks/`), lower the maximum white level and avoid large
  pure-white fields; set the level from a test on the actual wall,
  never from the grading monitor [judgment].
- A wall's gamut and brightness vary by panel and by age; ask the
  operator for a test card (`../../../out-of-home/SKILL.md`) and
  proof a saturated brand colour at 100% and 50% brightness.
- Start: P3 content for a P3-capable wall, otherwise Rec. 709 limited
  to avoid wall clipping [judgment]. Depart when: the operator gives
  the wall's own profile; use it.
- Trap: an HDR master on a wall that expects SDR: its automatic
  conversion decides your look.

## Print

- ICC colour management uses a D50 colorimetric profile connection
  space in v4 profiles [S7021]; a screen colour becomes print colour
  through two profiles, the display's and the press's.
- Saturated screen colours, especially cyan, green and bright orange,
  often fall outside a CMYK press's gamut and are clipped
  [judgment]. A brand colour defined in sRGB therefore prints duller;
  ask for the brand's spot or CMYK value instead of converting from
  the screen value (`../../playbooks/brand-across-media.md`).
- Soft-proof the still with the press profile before approval. Not
  run here: no press (CMYK) profile is installed in this session, so no
  conversion was measured.
- Needs the owner: a printed contract proof and a measured press run.

## Text contrast

WCAG contrast ratio: the lighter relative luminance plus 0.05 divided
by the darker plus 0.05, with luminance from linearised sRGB (0.2126 R,
0.7152 G, 0.0722 B). Text needs at least 4.5:1, large text at least 3:1
[S7028]. Run here with `../../scripts/colour-check.mjs contrast`:
white on a gold 212,175,55 is 2.10:1 (fail); black on the same gold is
9.99:1; white on sand 194,160,110 is 2.46:1 (fail); white on deep
green 0,102,51 is 7.12:1 (pass).

Rule: measure the worst frame of the shot under the title's time
window, not the average, and add a scrim of 40 to 60% black behind
light text on a bright shot [judgment]. Arabic text at small sizes has
thin strokes: use the large-text bar only for text that is truly large
(`../../frameworks/arabic-and-bilingual.md`).

## Choosing

- A TV spot with a channel sheet: the sheet, then R 103 where the sheet
  is silent; legalise last.
- Social and web only: platform re-encoding matters more than R 103;
  deliver limited-range SDR and check BRNG for a range mistake.
- A mall or roadside LED: a wall-specific grade and a site test; not a
  copy of the phone master.
- Print or packaging beside a film: a separate colour route; never
  sample the brand colour from a video frame.
- Not suited: any single "legal" number applied to all screens.
