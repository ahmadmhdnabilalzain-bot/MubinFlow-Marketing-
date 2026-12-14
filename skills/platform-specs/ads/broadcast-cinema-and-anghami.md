# Masters for UAE TV, cinema and Gulf audio

Verified: 2026-12-14

Read when a spot goes to a Gulf TV channel, a cinema screen, a radio
station or Anghami. Loudness theory lives in the video-editing pack's
loudness standards file; this file holds what changes in the UAE and
what to ask for.

## Re-read 2026-12-14 [S14481]
The PDFs were read today through a text extract. The UAE cinema rate
card (2023) still states one DCP for each location, picture 1998 x 1080
and sound in Dolby Stereo at a maximum of 82 dB, and a raw file as a
high-resolution .mov at 1998 x 1080. The UK cinema contractor sheet
(2026) still fails a spot whose Leq(m) exceeds 82 dB measured to ISO
21727. EBU R 128 (November 2023) states Target Level -23.0 LUFS, a
deviation of up to 1.0 LU only where the target is not practical (for
example live programmes), and 0.2 LU for measurement error in QC.
The rate card's age (2023) is unchanged, so confirm it with the sales
house.

## UAE TV: no published channel spec was found

- No UAE or Gulf broadcaster's technical delivery page was read. The
  channel or its sales house (traffic desk) gives the spec in writing;
  record the date and the name [unverified].
- Until it arrives, build the master to EBU R 128 and flag it as
  provisional: -23.0 LUFS, true peak -1 dBTP [S123]. The short-form
  advert rule (short-term maximum -18.0 LUFS) is in the video-editing
  pack's loudness file. The channel's figure overrides this. Measure
  with a BS.1770 meter [S124].
- Ask the traffic desk, in one message: file wrapper and codec
  (MXF, ProRes or XDCAM); frame rate (25 fps is common in the
  region [judgment]); HD size; audio layout and channel order;
  loudness target and true-peak limit; slate, bars and tone
  rules; head and tail handles; Arabic subtitle or logo-safe area;
  lead time for QC; who approves content (see the
  [compliance](../../compliance/SKILL.md) pack) [unverified].
- A rejection costs the slot: deliver five working days before the
  first air date, or earlier if the desk asks [judgment].

## UAE cinema

- A UAE cinema sales house states the material rule for digital
  screens: one DCP (Digital Cinema Package) for each location; the
  picture 1998 x 1080 pixels; sound in Dolby Stereo at a maximum of
  82 dB [S121]. The page is a 2023 rate card; confirm it is current.
- 1998 x 1080 is the 2K "flat" container (1.85:1) of the DCI
  standard [S121]. Scope (2.39:1) material sits at 2048 x 858
  inside 2K; ask the sales house which one the circuit wants
  [unverified].
- The 82 dB figure is a measured room level in Leq(m), the same
  basis a UK cinema contractor publishes (Leq(m) over 82 dB
  fails; measured to ISO 21727) [S125]. It is not LUFS. A spot
  mixed to a broadcast LUFS target can still read hot in the
  room. Ask the sales house which meter it uses and mix to its
  number; where it has none, mix and check with a Leq(m)
  meter [judgment].
- A DCP is made by a cinema mastering house from a ProRes or
  uncompressed file; the agency supplies the file and the house
  returns the DCP for each circuit. Encrypted packages need a
  key per screen [unverified]. An agency never claims a DCP is
  accepted until the exhibitor's QC says so.
- Lead time: ask for it; a secondary vendor page says seven to ten
  working days before launch [unverified].
- Regulatory content rules apply to cinema too: route the film
  through the content approval the [compliance](../../compliance/SKILL.md)
  pack lists before mastering.

## Radio stations and Anghami

- Gulf radio: the traffic desk names the file type, length and
  loudness; take it in writing [unverified]. See
  [audio ads](audio-ads.md) for the table.
- Anghami: its own help and advertising pages returned HTTP 403 or
  406 to an automated read, so no format, file spec or companion
  size was read. A third-party audio guide lists the length as 20
  seconds or under and no companion image [S122][unverified].
  This gap stays open until the Anghami sales contact answers in
  writing. Send the intake below.
- Anghami intake (one message): ad formats sold in the UAE (audio,
  video, display, sponsored playlist); length; file type; size;
  sample rate and bit depth; loudness target and true-peak limit;
  companion image size and safe area; Arabic copy and
  approval rules; lead time; reporting (impressions, listen-
  through) and who sends it. Record the answer in
  [audio ads](audio-ads.md) with the date and the name.

## When the standard move is wrong

- Delivering one -23 LUFS file to every channel: cinema is judged in
  the room; a radio desk may want -16 or a peak-only limit
  [judgment].
- Letting the cinema house guess the audio: send stems and a
  reference, and ask for the Leq(m) reading with the DCP.

Guidance for marketers, not legal advice; confirm with the channel or
exhibitor before delivery.

## Advanced methods
1. **Three-meter workflow.** Measure integrated LUFS and true peak for
   broadcast; measure Leq(m) with a room meter for cinema; measure
   loudness range for radio and keep it under about 8 LU [judgment].
2. **Delivery pack.** Per destination: master file, stems, a one-page
   spec record with the date and the name of the person who gave it,
   and the QC report.
3. **Slate and tone.** Add bars, tone and a slate only where the desk
   requests them; some stations reject extras.
4. **Dry run.** Send the sample file two weeks early and ask for QC
   feedback in writing.

## Choosing
- TV spot for a UAE channel: provisional EBU R 128 master until the
  traffic desk replies; not a web-loudness file.
- Cinema in malls: DCP through a mastering house, with the sales
  house's meter named; not an MP4 upload.
- Radio and Anghami: written specification first; do not reuse the
  Spotify file without checking.

## Traps
- Believing an old rate card is the current rule.
- Mixing cinema to LUFS and failing the room check.
- Delivering on the air date minus one day.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14481]
[S123] [S124] [S121] [S125].
Not readable today (bot check, script-only page or empty): [S122]. Lines
resting only on them keep the earlier dated reading and are [unverified] until
a person opens the page.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
