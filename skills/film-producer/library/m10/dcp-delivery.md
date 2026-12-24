# DCP delivery for cinema

Advice only: not a service we sell. No DCP is made (5ay).

Verified: 2026-12-14. Topic T60. The ad-slot specs are in
`platform-specs/ads/broadcast-cinema-and-anghami.md`. This file covers
making and checking a DCP (digital cinema package) with open software,
and what to ask a cinema or an advertising seller before delivery. A
cinema's own technical sheet overrides this file.

**Advice only: not a service we sell.** Our films are 1920 wide at most
(5ay): we make no 2K (1998 or 2048 wide) or 4K container; a mastering
house does that on its own package.

## What a DCP is, and the tool

DCP-o-matic makes DCPs from video, audio and text, and verifies and
plays them. It is free and open source under the GNU GPL [S10900]. It
was not installed here; this file is from its manual, read today, and
nothing in it was run through DCP-o-matic itself.

## Settings that matter [S10901][S10902][S10906]

- **Container.** DCI Flat is 1.85:1; for 2K that is 1998x1080. Content of
  another ratio is padded with black to the container [S10906]. Choose
  the container from the film's picture, then pillarbox, not stretch.
- **Resolution.** 2K unless the picture is good enough to justify 4K.
- **Frame rate.** Only 24 fps video and 48 kHz audio are guaranteed to
  play on every DCI projector; 25, 30, 48, 50 and 60 are often
  supported, but a projector may refuse them [S10902]. For an unknown
  cinema use 24.
- **JPEG2000 bandwidth.** 50 to 250 Mbit/s, and most commercial DCPs use
  75 to 125 Mbit/s [S10901]. At 24 fps, 125 Mbit/s is about 651 kB a
  frame and the 250 Mbit/s cap about 1.30 MB a frame.
- **Standard.** SMPTE, not Interop, if in doubt [S10901]; a DCP holding
  both fails verification [S10903].
- **Name.** The ISDCF naming is for projectionists to read; tick "Use
  ISDCF name" [S10901]. The content type (feature, trailer, advert) can
  change where it shows on the projector's server [S10901].
- **Audio.** 24-bit is required; the verifier flags otherwise [S10903].

## The 25 to 24 slowdown

A 25 fps film in a 24 fps DCP is run slow and its audio resampled to
match [S10902]. Run here: the film is 4.17 per cent longer, so 90 s
becomes 93.75 s, and pitch falls about 71 cents. An ad slot with a
fixed 90 s fails. Cut at 24 fps from the start, or cut the length to fit.

## A test frame (run 14 Dec 2026)

FFmpeg's `jpeg2000` encoder wrote one 1998x1080 test frame of 216 kB,
well under the 250 Mbit/s cap per frame, which only shows the cap is
easy to meet on flat test images. It is not a DCP. [S10903]

## Verify before shipping

Open the DCP in the DCP-o-matic player and run Verify DCP. It reports
Errors, Bv2.1 errors and Warnings; fix every Error [S10903]. Typical
errors are hash mismatches, a missing file in the asset map, a CPL
or PKL fault, both SMPTE and Interop files, or a frame over the
250 Mbit/s cap [S10903].

## Delivery media

Use a network transfer if the cinema or seller allows it. For a drive,
ext2 is the only format guaranteed in all cinemas; macOS and Windows
drives often need the DCP-o-matic Disk Writer to write ext2 [S10904].
If the DCP is encrypted, the cinema needs a KDM for each screen and the
film cannot play without it [S10905]; whether to encrypt is the
seller's rule, and the key's custody is the owner's decision.

## Ask the cinema seller (in writing)

Container and frame rate, audio channels, reel rule, whether encrypted,
the drive format, the latest delivery date, the test screening, who
holds the KDM, and their re-delivery fee. Record the answer date.
[judgment]

## Trap

Making a DCP at 25 fps because the film is 25 fps and finding out at
the test screening that audio and length changed.

## Choosing

- **DCP-o-matic** fits one cinema ad or short, made once; needs a
  person on the seat and time to encode; encoding can take hours [S10901].
- **The seller's own transcode** fits a cinema ad network that takes a
  ProRes or H.264 master; ask first: it saves the DCP step.
- **A paid mastering house** fits a feature or a festival delivery;
  needs the owner.
