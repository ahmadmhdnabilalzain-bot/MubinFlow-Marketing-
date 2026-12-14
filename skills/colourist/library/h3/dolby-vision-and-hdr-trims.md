# Dolby Vision, HDR10, HLG and the trim pass

Verified: 2026-12-14

When you need X, read from the line of Y:
- What each HDR format carries: "The formats".
- What Dolby Vision metadata is and what a trim does: "Metadata levels".
- How to run an HDR master with an SDR trim: "Trim method".
- What is free and what needs the owner: "Free and paid".
- Whether a brief should be HDR at all: "Choosing".

## When to use

Use when a film may be delivered in HDR (a hero film for a screen that
shows it, a phone-first launch). The decision whether to do HDR is
`../../playbooks/deliver-hdr-or-not.md`; levels and gamut are
`../../frameworks/hdr-and-wide-gamut.md`; the tone-map operators are
`tonemap-operators.md`.

## The formats

Resolve names five approaches to mastering HDR: Dolby Vision, HDR10,
HDR10+, HDR Vivid and Hybrid Log-Gamma [S7010]. In short:
- HDR10: PQ (SMPTE ST 2084) with static mastering metadata (peak and
  primaries) and MaxCLL and MaxFALL; one grade for all screens
  [S7010][S7015].
- HLG: a hybrid curve that is compatible with conventional displays
  and needs no production metadata [S7012]; common on phones
  [judgment].
- Dolby Vision: PQ plus dynamic per-shot metadata so one graded master
  maps to screens of different peak brightness; the HDR grade comes
  first and SDR and lower-peak versions derive from it [S7011][S7010].
- HDR10+ is another dynamic-metadata format that Resolve can generate
  alongside Dolby Vision [S7010]; HDR Vivid is named by Resolve and not
  covered here beyond its name [S7010].

The PQ and HLG signal definitions sit in ITU-R BT.2100; version 3
(02/2025) is the one in force [S7018].

A phone's playback list shows what reaches viewers: an iPhone 15 Pro
plays Dolby Vision, HDR10 and HLG [S7016].

## Metadata levels

Dolby Vision metadata is organised in levels [S7010]:
- L0: global description of the mastering display and targets.
- L1: analysis metadata, generated automatically (min, average and
  max luminance per shot) [S7010][S7011].
- L2: v2.9 trim metadata, set by the colourist, for a target such as a
  100 nit BT.709 display [S7010].
- L3: offset added to L1 for v4.0, including the mid-tone offset.
- L5: aspect ratio of the picture inside the container.
- L6: MaxCLL and MaxFALL, as HDR10 needs them.
- L8: v4.0 trim metadata, the current form of L2.

Resolve's manual recommends v4.0 for analysis and trimming and can
export v2.9 metadata from a v4.0 project for old deliveries [S7010].

## Trim method

Rule: grade the HDR master first, in PQ with P3 or Rec. 2020 as the
working space [S7011]; analyse; then trim only for the targets and the
shots that need it. One 100 nit trim pass is the minimum that guides
the conversion all the way to SDR, and Dolby Vision uses it to guide
intermediate displays such as 700 or 1200 nits; more passes (say 100
and 1000) give it more to go on; shots with good analysis need no trim
[S7010].

Start: check the analysis on the SDR target (100 nits, Rec. 709) for
every shot before trimming; trim the shots where skin, a brand colour
or a bright sky leave their bands (`../../frameworks/skin-tone-range.md`,
`delivery-limits.md`). Depart when: the film is a short ad with a few
dozen shots; trim all of them rather than rely on analysis.

Timeline limits in Resolve [S7010]: clips to analyse sit on video
track V1; overlapping or composited clips must be made into one
compound clip first; only one letterbox direction at a time.

Trap: a trim made on a monitor that cannot reach the mastering peak
(a 600 nit panel used as a "1000 nit" master): every trim is then
wrong. Dolby asks for a Tier 1 display of at least 1000 nits peak,
black at or below 0.001 nits and contrast of at least 1,000,000:1
[S7011]; Resolve's manual quotes a floor of 1000 nits, 200,000:1,
black at 0.005 nits and 99% of P3 [S7010]. The two documents differ;
the stricter set is the safer reference.

HDR levels and scopes: a code-to-nits table helps read a legacy
10-bit scope: 100 nits is code 520, 203 nits is 593 (the BT.2408
diffuse white of SDR cut into 1000 nit HDR), 1000 nits is 767 and
4000 nits is 920 [S7010]. Resolve's own scope can show nits directly
with the HDR waveform scale [S7010].

## Free and paid

- Free: Dolby's integrated solution in grading tools (analysis, iCMU
  playback to a target, XML export, mezzanine or IMF export, a derived
  SDR render); free command-line tools Metafier, CM Offline,
  Mezzinator and CM Analyze [S7011]. Resolve's manual says Dolby
  Vision monitoring and automatic metadata work in the free edition
  and in Studio, while a later chapter calls the internal CMU Studio
  only [S7010]: the manual disagrees with itself, so test the
  installed edition before promising it.
- Paid and needs the owner: the Dolby Vision Trims licence, which
  unlocks the full 21 primary and six-vector colour trim controls
  [S7011]; Resolve Studio; a DeckLink 8K Pro G2 or similar for HDMI
  tunnelling and a reference HDR display [S7010].

Until the owner buys them, the agency delivers HDR10 or HLG and a
hand-graded SDR version; it does not promise Dolby Vision.

## Choosing

- A phone-first launch film for social: HLG, or SDR only. Fits the
  audience; the platform decides the rest
  (`../../frameworks/platform-re-encoding.md`).
- A hero film for a cinema, a hotel or retail screen with PQ HDR:
  HDR10 with a separate hand-trimmed SDR master; Dolby Vision when the
  owner buys trims and the client's screens support it.
- A streaming-service delivery: the service's spec decides; do not
  start without it.
- Not suited: HDR for a job whose only viewers see a small SDR feed;
  a Dolby Vision promise made without the licence, display and
  hardware named above.
