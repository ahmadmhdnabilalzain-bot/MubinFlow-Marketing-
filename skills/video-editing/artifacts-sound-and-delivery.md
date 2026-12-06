# Sound and delivery artifacts

Read when writing a mix sheet, grade notes, a title sheet, a delivery
sheet or a check report. Examples use the fictional Rimal Roastery and
Daleel Home Care.

## Mix sheet

Definition: the record of every sound decision and the measured result
of the exported file. Done when the measured numbers come from the
exported file, not the timeline, and each is inside its target.

Fields: `project`, `version`, `destination`; per track: `source`,
`clean-up` applied, `level` in dB, `eq` (cut or boost, frequency, dB),
`dynamics` (ratio, threshold, release), `duck` (amount, attack,
release); then `measured`: integrated LUFS, true peak dBTP, loudness
range LU, maximum short-term LUFS, silence at head and tail; `target`
and `pass` per measure; `tool`.

```
Mix sheet  rim_c0142_vid_9x16_ar_v2   dest: vertical social
A1 voice  hum cut 50 Hz notch; highpass 80 Hz; level 0 dB;
   compression 2:1 from -24 dBFS, release 120 ms
A2 music  level -16 dB under voice; duck -8 dB, attack 80 ms,
   release 400 ms when A1 active
A3 effects  steam and pour at -20 dB
measured (exported mp4, tool: loudness filter, two passes)
  integrated -14.2 LUFS  target about -14  pass
  true peak -1.4 dBTP     target <= -1     pass
  loudness range 5.1 LU   no target        recorded
  head silence 0.0 s  tail 0.4 s  pass
```

## Grade notes

Definition: the colour decisions as numbers and words so another
person can reproduce them. Done when each shot has a primary
correction, the look is named, and every number has a unit.

Fields: `project`, `colour space in`, `working`, `out`; per shot or
group: `exposure` (stops), `white balance` (kelvin and tint, or
neutral sample values), `contrast`, `saturation` (per cent), `skin`
(measured hue angle and where it sits relative to the skin line),
`secondary` (what, mask, change); then `look` (name, how built),
`reference frame ids`, and `do not touch` (items kept natural).

```
Grade notes  Daleel Home Care  spot 16x9  in: Rec.709 tagged (phone)
shots 01-04 interior: exposure +0.5 stop; wb 4800 K tint +4;
  contrast +8; saturation 100; skin 6 degrees from skin line, ok
shot 05 exterior: exposure -0.3 stop; wb 6200 K; sky secondary
  saturation -10 per cent
look "Daleel clean": lift mids +3, teal-free, brand blue pushed to
  hex 0B5FA5 in logos only, not in footage
do not touch: uniform colour, van paint, customer faces
```

## Title sheet

Definition: every piece of on-screen text with its text, language,
timing, position, style and animation, one row each. Done when a
renderer needs nothing else to draw it and every row has been proof-read
by a person who reads the language.

Fields per row: `id`, `kind` (name card, lower third, headline,
caption note, price, call to action, logo), `text` exactly as shown
with line breaks, `language` and `direction`, `in`, `out` (timecodes),
`position` (pixel box from the top left of the frame), `font` and size
in pixels, `colour` (hex), `background`, `animation` (type, length in
frames, easing), `safe zone` check result.

```
T01 name card  "ليلى الراشد" / "Layla Al Rashid, Founder"  ar rtl +
  en ltr  in 00:00:04:00 out 00:00:08:00  box x72 y1380 w936 h180
  Arabic 56 px, Latin 44 px  colour #FFFFFF on #1B1B1B at 70 per
  cent  animation slide in 8 frames ease-out, out 6 frames ease-in
  safe zone: inside, checked against platform-specs
```

(Gloss: Layla Al Rashid, Founder.)

## Delivery sheet

Definition: one document that fixes every export for one project: for
each destination, the file, its encoding, its colour and audio
settings, its name, and its measured result. Done when each export
file has been probed after rendering and matches its line.

Fields per destination: `destination`, `file name`, `container`,
`video codec`, `profile`, `resolution`, `frame rate`, `scan`, `bit rate
and mode`, `pixel format and chroma`, `colour primaries, transfer,
matrix, range`, `audio codec`, `channels`, `sample rate`, `bit rate`,
`loudness target and measured`, `captions` (burned, sidecar or none),
`duration`, `size`, `platform-specs link used`. Examples in
export-and-delivery.md.

## Check report

Definition: the record of the final check, one line per item with the
result and the evidence. Done when no item is blank. Results are
`pass`, `fail`, `not checked: <missing input>` or `person to confirm`.

Fields: `item`, `input used`, `result`, `evidence` (timecode, measured
value, frame id or file name), `action` for each fail.

```
J2 flash frame  shot list  pass  0 shots under 3 frames of 41 found
L1 loudness  exported file  pass  -14.2 LUFS, -1.4 dBTP, tool named
C4 colour match  frames  fail  shots 03 and 04 differ 380 K at
  00:00:12:00 -> regrade 03
S2 lip sync  not checked: no audio start offsets supplied
```

Full item list and detection rules: final-check.md.
