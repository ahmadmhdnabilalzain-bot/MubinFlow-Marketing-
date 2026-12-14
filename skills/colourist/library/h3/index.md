# Unit H3 library: the colour pipeline reference

Camera curves, ACES, Resolve colour management, tags, HDR and Dolby
Vision trims, tone-map operators, phone peaks, delivery limits, chroma
and illuminants, memory colours, day for night, colour scripts, looks,
and relight. Each file gives rules, starting points, when to depart,
traps and a Choosing part: which brief it fits and which it does not.
They are ideas for a brief, not defaults. Methods that could run here
say so; paid items say "needs the owner". The script
`../../scripts/colour-check.mjs` checks colour tags from ffprobe JSON
and text contrast; its tests are `../../scripts/colour-check.test.mjs`.

## Pipeline reference

- [camera-curves](camera-curves.md): read for a log clip's curve, gamut,
  grey code and exposure check.
- [aces-transforms](aces-transforms.md): read for ACES encodings, input
  and output transforms, ACES 1.3 against 2.0.
- [resolve-colour-management](resolve-colour-management.md): read for
  Resolve's four modes, presets, DRT options, SDR and HDR rules.
- [container-tags](container-tags.md): read for tag sets, code points,
  FFmpeg and x265 tag options, and the tag check.
- [aces-2-output-ids-and-gamut](aces-2-output-ids-and-gamut.md): read
  for ACES 2.0 output transform IDs, gamut compression for VFX pulls
  and returns, and replacing legacy looks.
- [video-metadata-messages](video-metadata-messages.md): read for the
  H.265 and H.274 AI usage and digitally signed content messages.
- [dolby-vision-and-hdr-trims](dolby-vision-and-hdr-trims.md): read for
  HDR formats, Dolby Vision metadata levels, the trim pass, what is paid.
- [tonemap-operators](tonemap-operators.md): read for HDR to SDR with
  FFmpeg and the operators compared on numbers.
- [phone-screens-and-peaks](phone-screens-and-peaks.md): read for phone
  peak brightness, surround, and judging a grade for phones.
- [delivery-limits](delivery-limits.md): read for broadcast range, LED
  and outdoor screens, print against screen, text contrast.
- [chroma-and-illuminants](chroma-and-illuminants.md): read for
  subsampling effects on keys and edges, colour temperature in mired.

## Technique and look

- [memory-colours](memory-colours.md): read for skin, sand, sky, sea and
  foliage bands and sky and sand recipes.
- [day-for-night](day-for-night.md): read for a day to night recipe,
  its traps and time-of-day shifts.
- [colour-scripts](colour-scripts.md): read for planning and measuring a
  colour arc across a film.
- [looks-catalogue](looks-catalogue.md): read for named looks with
  numbers, halation, glow and grain.
- [relight-and-primaries](relight-and-primaries.md): read for lift,
  gamma, gain, CDL, contrast, saturation, vignette and relight.

## Playbooks and examples

- [pipeline-for-a-source](pipeline-for-a-source.md): read for source to
  master pipeline choice with rejected routes and checks.
- [hdr-master-and-sdr-trim](hdr-master-and-sdr-trim.md): read for an HDR
  master, its SDR second grade and the phone check.
- [look-and-time-of-day](look-and-time-of-day.md): read for a look, a
  colour script and wrong-hour shots in one film.
- [rimal-phone-launch-pipeline](rimal-phone-launch-pipeline.md): read for
  a phone, cinema and render mix with a gold pack (fictional).
- [daleel-night-call-film](daleel-night-call-film.md): read for day for
  night with a colour script in a summer film (fictional).
- [sahaab-hdr-or-sdr-decision](sahaab-hdr-or-sdr-decision.md): read for
  an HDR or SDR decision and a tone-map choice (fictional).
