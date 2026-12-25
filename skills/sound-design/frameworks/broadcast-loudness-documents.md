# Broadcast loudness: the delivery spec decides

Read when a master goes to a broadcaster, a radio station, a stream or
a venue, and when a sound is measured on more than two channels. The
station's or platform's delivery spec decides every number: measure
integrated loudness and true peak against it. No target is assumed from
memory. [judgment]
Destination table: [levels](levels-ducking-and-bands.md).

## Measuring

- Measure the whole mix, never the speech alone, for a short spot.
- Channel weights (ITU-R BS.1770-5): left, right, centre 1.00; left
  and right surround 1.41 (+1.5 dB); LFE not counted. For placed
  channels or objects the weight is 1.41 where azimuth is 60 to 120
  degrees and elevation is under 30 degrees; every other position
  1.00. [S35009] A side-placed effect therefore reads 1.5 dB louder
  than the same effect in front.
- A lower target set on purpose is flagged, so nobody lifts it.

## Dialnorm and the peak ceiling

- Loudness metadata must show the true programme loudness. A dialnorm
  of -27 (the Dolby Digital factory default) or -31 (the lowest) on
  an external file suggests nobody set it, or it was set to sound
  louder: discard it and measure again. [S35005]
- Dialnorm names dialogue loudness only if the file was
  anchor-normalised; otherwise it is the whole programme. [S35005]
- Re-broadcast and data reduction need a lower ceiling than the spec's
  own: -2 dBTP for MPEG-1 Layer II and Dolby AC-3, through an end-stage
  limiter before the encoder; lower again at low bit rates. [S35005]
  [S35006]
- Distribution never changes a programme's dynamics unless needed to
  avoid overload. [S35006]

## Choosing

- Spot, short form: take the spec; re-encoded on the way, leave more
  true-peak headroom.
- Stereo and 5.1 of one spot: measure both; the 5.1 surround weight
  can make a side effect the loudest event.
- A file with dialnorm -27 and no sheet: measure, set it, say so.

## Failure modes

- Reading the speech only for a spot. Whole mix, always.
- Taking the spec's ceiling as enough for a station that re-encodes.
