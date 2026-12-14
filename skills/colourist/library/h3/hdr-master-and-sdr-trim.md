# Playbook: an HDR master, its SDR version and the phone check

Verified: 2026-12-14

## Trigger

The decision to make HDR has been taken (`../../playbooks/deliver-hdr-
or-not.md`: a verified HDR destination, a camera or phone source in HLG
or PQ, a client with HDR screens). The film now needs an HDR master, an
SDR version that is a graded second master, and proof on phones.

## Inputs

The probe table of every source, the destination rows
(`../../frameworks/hdr-and-wide-gamut.md`), the mastering display's
real peak, the brand colours, the skin list (`../../frameworks/skin-
tone-range.md`), the engine and its edition (`../../tools.md`).

## Steps

1. Confirm the mastering display's peak and black. Done when the pass
   gives them; if the display is under 1000 nits peak, grade HDR to
   what it reaches and say so (`dolby-vision-and-hdr-trims.md`).
2. Set the working space: PQ on P3 or BT.2020 (`resolve-colour-
   management.md` presets HDR P3 Broadcast or HDR Rec.2020, or
   DaVinci Wide Gamut). Done when the project has one timeline space
   and it is written in the pass.
3. Set levels: diffuse white about 203 nits for HDR, with highlights,
   lamps and glints above it; no face above diffuse white
   (`phone-screens-and-peaks.md`). Done when the scope in nits shows
   skin well under 203 and no flat area at peak.
4. Grade the HDR master. Done when brand colours and skin pass their
   tolerances on the HDR monitor.
5. Make the SDR master. Choose the route by brief:
   - Dolby Vision trims licence held by the owner: analyse, trim at
     100 nits, then the SDR render (`dolby-vision-and-hdr-trims.md`).
   - No licence: tone map with a chosen operator
     (`tonemap-operators.md`), then grade by hand; this is a second
     grade, not a conversion.
   Done when the SDR master has its own tags (SDR HD set,
   `container-tags.md`).
6. Check both: BRNG and range on the SDR file, nits and MaxCLL on the
   HDR file, tags on both, and the HLG or PQ file on the SDR
   fallback. Done when `../../scripts/colour-check.mjs tags` passes
   both probes.
7. Proof for phones: render both masters' frames at three conditions
   and check detail in the bottom 10% (`phone-screens-and-peaks.md`).
   Done when the three-condition check is in the pass.
8. Write the pass: working space, mastering peak, trims, rejected
   routes with reasons, in the "Rejected alternatives" field of the
   pass (`../m8/alternatives-rejected.md`).

## Quality gate

- Mastering display peak and black are written in the pass, not
  assumed.
- HDR tags: bt2020, smpte2084 (or arib-std-b67), bt2020nc, tv, 10-bit,
  with master-display and max-cll from the real display
  (`container-tags.md`).
- The SDR master is a separate file with SDR HD tags, never the HDR
  file with tags changed.
- No face above diffuse white; no brand colour out of tolerance in
  either master.
- Needs the owner is recorded for any paid item used (Dolby trims,
  Studio, hardware) and none was assumed.

## Output

Two masters, two probes, one `grade-pass` with the HDR block: peak,
space, route, trims, rejected alternatives and checks (commands and
last lines).

## Failure modes

- A 600 nit monitor treated as a 1000 nit master: trims are wrong.
- HDR file tagged without master-display or max-cll, so players guess.
- The SDR version made by tag change: clipped, flat or neon colour
  (`../../playbooks/deliver-hdr-or-not.md`).
- Dolby Vision promised without a licence and the hardware.
- Titles at HDR peak white: glare; set graphics white to about
  diffuse white (`resolve-colour-management.md`).

## Choosing

- A verified HDR destination and an HDR source: an HDR master and a
  separate SDR master. Not one file with changed tags.
- A trims licence held by the owner: the Dolby Vision route with
  trims at 100 nits. Not an assumption: any paid item is "needs the
  owner".
- No licence: a chosen tone-map operator, then a hand grade, as a
  second grade. Not a plain conversion.
- A mastering display under 1000 nits: grade to what it reaches and
  say so. Not the figure of a better display.

Traps: a face above diffuse white; MaxCLL taken from a guess, not the
real display.

Reopen if: the mastering display, the licence or a platform row
changes.
