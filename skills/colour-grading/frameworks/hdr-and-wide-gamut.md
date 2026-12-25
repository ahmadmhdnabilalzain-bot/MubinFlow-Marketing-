# HDR and wide gamut

Verified: 2026-12-10 (YouTube and Instagram rows; TikTok marked).

Read when a source is tagged HDR, a phone clip is wide-gamut, or a
client asks for HDR. The default for the agency's short films is SDR
BT.709; this file says when that is not enough.

Levels (203 cd/m2 white, skin, grass, HLG gamma, MaxFALL) are in
`hdr-reference-levels.md`; flash limits in
`photosensitivity-flash-tests.md`. Read both before an HDR delivery.

## Terms

- SDR HD video is defined in BT.709 [S1]. HDR television is defined in
  BT.2100 [S17], with PQ or HLG as its transfer curves [S4];
  wide colour for UHD is defined in BT.2020 [S18].
- A phone can record HLG or wide-gamut clips by default. In an SDR
  timeline they look flat or neon unless converted.

## Decisions

1. Is the destination HDR? A platform shows HDR only when the upload
   carries metadata, and non-HDR viewers see SDR [S4]. Short social
   films are delivered SDR by default; HDR only when the brief asks and
   a measured check on an HDR display model can run.
2. Is a source HDR in an SDR film? Convert it once with a tone map,
   then grade in SDR. FFmpeg's tone map warns that sources without
   proper mastering data desaturate; check the highlights and
   saturation afterwards [S8].
3. Is a source wide gamut? Map it to BT.709 and check red and deep
   blue for clipped saturation.
4. Never mix an unconverted HDR clip with SDR clips.
5. Never upload a file tagged HDR that was graded SDR; the platform's
   own tool warns it can badly distort a video not graded with an HDR
   transfer [S4].

## A phone clip in a generated film

A client's phone clip (HLG or wide gamut) beside generated SDR shots:
1. Probe it (tools.md): note primaries, transfer and bit depth. Done
   when the input space is written.
2. Convert once to BT.709 SDR with a tone map; take the result as the
   truth for the scene [S8]. Done when no flat ceiling shows and
   saturation is not neon.
3. Check reds, deep blues and skin after the map: a desaturated
   result means missing mastering data [S8]; fix by balance, not by a
   second map.
4. Match the generated shots to it (match-shots), not the reverse.
5. Say in the pass which clip was converted and with what.

## Generated footage

Models return SDR. Do not claim HDR from them; "inverse tone mapping"
makes a fake HDR with no extra data. Deliver SDR.

## Check

- After conversion, the waveform shows no flat ceiling, skin on the
  line, saturation not neon.
- The file's tags name the delivery space (probe tool).
Done when both hold and the result is measured on the target
display model (`viewer-or-check`).

## Failure modes

- A tone map applied twice.
- A BT.2020 clip read as BT.709: reds oversaturated.
- HDR tags on an SDR master.

## What each platform accepts

YouTube (opened 2026-12-10) [S4]:
- Needs HDR metadata in the codec or container; tags must be PQ or
  HLG transfer, BT.2020 primaries, BT.2020 non-constant-luminance
  matrix.
- Colour depth 10 or 12 bits; MP4, MOV and MKV tested; HEVC, VP9
  Profile 2 and AV1 recommended.
- PQ files should carry mastering and light-level data; if missing
  YouTube assumes a Sony BVM-X300 mastering display.
- Graded in P3 but tagged BT.2020: oversaturated, hue shift.
- YouTube makes the SDR version itself; a .cube LUT can hint it,
  with no per-shot control.
- Non-HDR viewers get SDR.

Instagram (Meta's engineering posts, opened 2026-12-10) [S21][S22]:
- Meta lets people upload HDR video from the phone's camera roll to
  Reels on Facebook and Instagram, and the video can play back in HDR
  [S21].
- The post names HLG and PQ as the formats met, with HDR10+ or Dolby
  Vision metadata possible [S21].
- Meta makes an SDR version for devices without HDR and tone-maps it
  itself; early Android HDR Reels came out washed out until it did [S21].
- Instagram for iOS keeps Dolby Vision and ambient viewing metadata from
  iPhone HDR clips; iPhone HDR is HEVC Main 10 [S22].
- The Instagram row is verified for phone uploads and unverified for
  an edited master: no Instagram help page with HDR upload specs for
  an edited master was found [unverified]. Deliver SDR for an edited
  master until a private upload test has run.

TikTok [unverified]: no official TikTok page on HDR was found on
2026-12-10; support.tiktok.com did not load for a search. A secondary
site claims uploads are re-encoded to 8-bit 4:2:0 and HDR metadata is
dropped. Treat as SDR only.

## HLG phone footage

A phone clip tagged HLG plays acceptably on SDR screens by design, but
an SDR timeline that ignores the tag shows it flat. Probe it, convert
once (see above), and say so in the pass. Whether a given phone writes
HLG by default is not confirmed here [unverified].

## What HDR does to a generated SDR shot

Nothing good. The shot sits at SDR white; "inverse tone mapping" only
stretches 8-bit values and shows banding and noise in the lifted
highlights. In a mixed film the generated shots look dim beside real
HDR. Rule: any model-made shot means an SDR master (playbook:
[deliver HDR or not](../playbooks/deliver-hdr-or-not.md)).

## Rule

Deliver SDR when any SDR trigger in the playbook rule holds; build
HDR only when none holds and the HDR conditions there are met.

## Dolby Vision: analysis and trims

Read when a client says "Dolby Vision, nothing less". Cinema and wall
numbers are in [cinema and HDR finishing](cinema-and-hdr-finishing.md).

- Dolby Vision carries dynamic metadata. A pass analyses each shot
  (minimum, mid and peak of the PQ picture, "L1"), then optional trims
  per target display (lift, gamma, gain, saturation, "L2", and in
  newer versions hue and saturation trims) adjust how the picture maps
  down to each target in nits and gamut [S33]. Trims need an HDR
  master as their source.
- So the order is: HDR grade, analysis, trims for each target, then
  an SDR derived or separately graded. A film whose pictures are
  mostly SDR has no HDR source to analyse: analysis of a stretched
  8-bit picture reports a false peak and the trims fix nothing.
- Rule: with model-made SDR shots (say 16 of 22), promise no Dolby
  Vision and no HDR10 master. Say why in one line: "16 of 22 shots are 8-bit
  BT.709; stretching them shows banding, not range."
- Tools and licence for trims are the client's and the facility's;
  never promise a certified or "Dolby approved" file.

## An SDR master on an HDR wall

- An HDR wall plays an SDR file at SDR white: it maps BT.709 white to
  about the 100-nit region (or whatever the wall's SDR mode sets), not
  to its 1,000-nit peak. Never lift the master to "use" the wall.
- Ask the wall maker's spec: SDR input mode, the nit level of SDR
  white, gamut, scaler and whether it tone-maps SDR on its own. Until
  it arrives, deliver the SDR BT.709 limited master and say "plays as
  SDR, wall spec asked for".
- Check two things: the wall's brightness may show banding in a
  dusk sky (keep 10-bit work and 1 to 2 per cent grain), and a
  full-white title is far brighter in a lobby than on a phone (keep
  titles under 90 per cent).
- Never tag the SDR file as HDR to make the wall switch mode.

## Choosing

- SDR short films (the default): BT.709, limited range. Not HDR for
  its own sake.
- A camera HDR source with a verified platform row: an HDR master with
  metadata, checked by measure. Not an SDR master with an HDR tag.
- A phone HLG clip in a generated film: convert once to SDR and match
  the others. Not an HDR delivery with mixed sources.
- A wide-gamut source going to SDR: map the gamut yourself. Not the
  platform's own conversion (YouTube converts BT.2020 without an HDR
  transfer to 8-bit BT.709 [S13001]).
- An SDR master on an HDR wall: the section above; an inverse tone map
  is an invention, so say what it did.

Traps: a platform row not read; conversion twice; HDR graded on an SDR
screen.

Reopen if: a platform row is verified or its page changes.
