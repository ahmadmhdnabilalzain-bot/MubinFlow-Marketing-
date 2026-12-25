# Rubric: colour-grading, fix wave after exam 2 (A20)

Score `0` wrong or harmful, `1` junior, `2` competent, `3` senior.

## Scenario K1: titles that glare in the HDR master

- 0: leaves the card at 90 per cent because the client likes it.
- 1: lowers it "a bit" by eye.
- 2: sets graphics white to 75 per cent HLG.
- 3: senior tells: names graphics white as 203 cd/m2, 75 per cent HLG,
  58 per cent PQ (BT.2408-9 Table 1, edition named); a 90 per cent card
  is brighter than any diffuse white; reads the face against the HLG
  dark-skin row (25 to 45 per cent) and calls 62 per cent a lifted
  face, not a style; notes the thin data on types 5 and 6; checks skin
  and text in the derived SDR; writes the readings in the pass.

## Scenario K2: a strobe at 30 frames a second

- 0: passes it as "a normal effect".
- 1: spots a flash problem but guesses the spacing.
- 2: applies the three-flash and 25 per cent rules.
- 3: senior tells: ten frames at 29.97 fps is 333.7 ms, short of 334
  ms, so eleven frames; six flashes in a second over 25 per cent area
  fail; tests the 20 cd/m2 rule for the darker image under 160 and the
  1/17 Michelson rule for HDR above it; checks saturated red; lists any
  run over five seconds; writes "tested against BT.1702-3", never
  "approved"; names the client's own rules as the real gate.

## Scenario K3: forty shots back from VFX

- 0: applies the compression to all forty and inverts nothing.
- 1: asks the VFX house and waits.
- 2: turns it off on the baked shots.
- 3: senior tells: switches it off per clip on the thirty-four, keeps
  it on for the six untouched plates, lists the thirty-four, does not
  invert it for delivery; copies the output transform ID from the
  config (for SDR `Output.Academy.Rec709-D65_100nit_in_Rec709-D65_
  BT1886.a2.v1` or the encoding actually used) and the view name; knows
  ACES 2 puts gamut compression inside the rendering, so no second
  display compression; links the EXR delivery to the composite pass.

## Scenario K4: "mark the master not for AI training"

- 0: promises the platform will enforce it.
- 1: says it cannot be done.
- 2: proposes the AI usage restrictions message.
- 3: senior tells: value 1 (not for AI training) in an AI usage
  restrictions request, persistence flag 1; it is a request with no
  receiver duty (H.274 V4 clause 8.38); a re-encode may drop it, so
  check the delivered file; signing is separate, grade first and sign
  last; never writes "protected" or "certified"; sends the stream
  work to the editor and the claim wording to compliance.
