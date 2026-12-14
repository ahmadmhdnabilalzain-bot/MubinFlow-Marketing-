# Pro Tools and Audition: where the controls are

Verified: 2026-12-14 (read again, still refused: see below)

Read when the sound steps in [tool map](tool-map.md) name Premiere,
Resolve or Final Cut but the sound person works in Adobe Audition or
Avid Pro Tools. Adobe's and Avid's help pages returned HTTP 403 to an
automated read on 2026-12-10, and again on 2026-12-14 (plain fetch
and the page-render tool both gave "Access Denied"), so every control name below
is from
product knowledge and is [unverified]. Names move between versions:
check the menu in the version on the desk, then correct this file.

## Adobe Audition [unverified]

- Loudness meter: the Loudness Meter and Loudness Radar effects
  (Effects menu, under the special group); set the standard (for
  example EBU R128) in the meter's preset.
- Match to a target: Match Loudness panel (Window menu): add files,
  choose the target LUFS and true-peak limit, run.
- Dialogue clean-up: Essential Sound panel, tag a clip as Dialogue
  and use Reduce Noise, Reduce Rumble, DeEss, Enhance Speech;
  Noise Reduction/Restoration effects for DeNoise and DeReverb.
- Limiting: Amplitude and Compression group, Hard Limiter or
  Multiband Compressor.
- Export: Multitrack Mixdown, and File > Export for the file format.

## Avid Pro Tools [unverified]

- Offline processing: AudioSuite menu; run an analysis or
  normalise there before the mix, and clip gain on the clip for
  level moves.
- Loudness: a loudness plug-in on the master (the version's
  loudness meter or a third-party BS.1770 meter); Pro Tools'
  own naming varies by version.
- Bounce: File > Bounce Mix, setting file type, bit depth and
  sample rate to the delivery spec.

## Rules for either

- Whatever the tool, the target and the true-peak limit come from the
  destination ([loudness standards](loudness-standards.md)); measure
  the bounced file again with a separate BS.1770 meter before sending
  [judgment].
- Do not write a step for a control you have not seen; ask the person
  at the desk for a screenshot of the menu.

## Choosing

- A control name from this file is a pointer, not a step: confirm it on
  the desk in the version in use before writing it into a hand-over.
- The editor's own meters first (Resolve, Premiere, Final Cut: see
  tool-map.md); Audition or Pro Tools only when the sound person works
  there.
- The target and true-peak limit come from the destination, never from
  the tool's preset; measure the bounce again with a second meter.
- Never write a step for a control nobody has seen: ask for a
  screenshot of the menu.
