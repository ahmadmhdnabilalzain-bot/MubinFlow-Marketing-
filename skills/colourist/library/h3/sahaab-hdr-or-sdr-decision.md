# Worked example: Sahaab Skin Clinic, HDR or SDR for the reception film

Verified: 2026-12-14

Fictional client: Sahaab Skin Clinic (`docs/standards/fixture-
clients.md`). Figures marked "worked example" are invented; those marked
"ran here" were measured in this session on test files.

## Brief

A 20-second film of the clinic's reception and a doctor speaking, shot
on a recent iPhone in HLG, to play on a lobby screen and on Instagram.
The lobby screen's model is not yet known. No claims about treatment
results appear in the film (`../../examples/grade-pass-sahaab.md` holds
the sector's rules).

## Decision: HDR or not

By the decision playbook (`../../playbooks/deliver-hdr-or-not.md`) and
`hdr-master-and-sdr-trim.md`:
- Instagram has no verified HDR row here; SDR it is.
- The lobby screen is unknown: until its spec arrives, SDR for it too.
- HDR becomes worth doing only if the screen is confirmed as PQ with
  at least 600 nits and the client agrees to approve a second grade.
Chosen: SDR now, HDR10 master later on request. Not Dolby Vision: it
needs the trims licence, a 1000 nit reference display and capture
hardware, all of which need the owner (`dolby-vision-and-hdr-trims.md`).
Not HLG delivery for the phone: the HLG phone clip survives only in a
player that reads the tags, and the platform re-encode decides what the
viewer gets (`../../frameworks/platform-re-encoding.md`).

## Converting the HLG clips

The tone-map operator was chosen by what the film must hold: skin and
the clinic's white coat (`tonemap-operators.md`).
- Chosen: mobius. Colour for in-range material holds: ran here on the
  test strip, 10 nits keeps its code (98) and 50 nits reads 185.
- Not hable: it darkens everything (10 nits read 66 against 98), and a
  clinic must look bright and clean.
- Not reinhard: it lifted 50 nits less accurately (169 against 192) and
  flattens detail on the white coat.
- Not clip: everything from 100 nits up is flat white; the sun on the
  window frame would burn.
Then a hand trim: skin window pulled back to its band
(`../../frameworks/skin-tone-range.md`), the coat held at 90 per cent.

## Skin, phone and checks

Dr Reem is MST 5 (worked example): skin level 44 per cent, angle 122
degrees after the convert; inside the band, so no more work. The patient
is MST 3 at level 58 per cent, inside theirs. Phone check at three
conditions (`phone-screens-and-peaks.md`): detail in the bottom 10 per
cent stayed separate; the reception's dark wood panel needed a 3 code
lift in the bright condition only, so no global lift was made.

Ran here, on test files built in this session (not the clinic's): a
PQ clip converted to SDR with the chain in `tonemap-operators.md` and
tagged with the SDR HD set passed `colour-check.mjs tags` ("tags ok");
a 10-bit HLG test clip tagged bt2020, arib-std-b67, bt2020nc also passed,
as it should, since it is a consistent HDR set; delivering that file
to the SDR-only destination would still be wrong, which the script
cannot see: the route decision is the colourist's.

## What this example teaches

- A decision not to make HDR is a result; it saves a second grade and
  a second check.
- Choosing an operator is choosing a failure: mobius keeps colour but
  has the least highlight detail, hable the most detail and the darkest
  picture.
- A brief that does not know its screen is a brief for SDR first.

## Recorded in the grade pass

- Route chosen: SDR Rec. 709 master from an HLG phone source with a
  mobius tone map; rejected: HDR10 now (screen unknown), Dolby Vision
  (licence and display needed), HLG delivery (platform re-encode).
- Look chosen: clean-neutral; rejected: warm hospitality (skin goes
  orange in a clinic) and high-key beauty (promises more than the
  clinic can show).
- Needs the owner: the screen model, and any HDR purchase.

## Choosing

Use this route when the screen is unknown or the platform has no
verified HDR row.
- Screen unknown, social destination: SDR now, an HDR10 master only on
  a confirmed PQ screen of 600 nits or more and a client who approves a
  second grade. Not HDR on spec.
- HLG phone source to SDR: pick the operator by what the film must
  hold (skin, white coat): mobius here. Not hable when the picture
  must stay bright and clean; not clip.
- A claim-sensitive sector: a neutral look. Not a warm hospitality
  look.

Traps: tagging an HLG file SDR without converting; a tone map chosen
on a test strip but never on the film's own frames.

Reopen if: the lobby screen's model arrives, or a platform HDR row is
verified.
