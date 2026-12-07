# HDR and wide gamut

Read when a source is tagged HDR, a phone clip is wide-gamut, or a
client asks for HDR. The default for the agency's short films is SDR
BT.709; this file says when that is not enough.

## Terms

- SDR HD video is defined in BT.709 [S1]. HDR uses BT.2100 with PQ or
  HLG [unverified]; wide colour uses BT.2020 [unverified].
- A phone can record HLG or wide-gamut clips by default. In an SDR
  timeline they look flat or neon unless converted.

## Decisions

1. Is the destination HDR? A platform shows HDR only when the upload
   carries metadata, and non-HDR viewers see SDR [S4]. Short social
   films are delivered SDR by default; HDR only when the brief asks and
   a person can check it on an HDR screen.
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

## Generated footage

Models return SDR. Do not claim HDR from them; "inverse tone mapping"
makes a fake HDR with no extra data. Deliver SDR.

## Check

- After conversion, the waveform shows no flat ceiling, skin on the
  line, saturation not neon.
- The file's tags name the delivery space (probe tool).
Done when both hold and a person has seen the result on the target
screen type (`viewer-or-person`).

## Failure modes

- A tone map applied twice.
- A BT.2020 clip read as BT.709: reds oversaturated.
- HDR tags on an SDR master.
