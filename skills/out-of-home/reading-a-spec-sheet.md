# Reading a spec sheet

Verified: 2026-12-10

An owner's spec sheet is the contract between the creative and the
screen. IAB's primer says a network should tell designers: loop or
slot length, capabilities (linear, dynamic, data-driven), physical
size, resolution and ratio, whether sound is available, which motion
types are accepted, file type and maximum size, codec, and content
restrictions [S11]. Those nine items are the minimum to collect.

## The request form for the client to send

One form per site or network; the client sends it and asks for a reply in
writing. We contact no owner.

1. Site name, emirate, face (A or B), and who the media owner is.
2. Screen type: LED, LCD, projection; pixel pitch; physical size in
   metres; pixel map for unusual shapes.
3. Native resolution and orientation; any safe area or masked
   corners.
4. Spot length and loop length; number of advertisers in the loop;
   whether spots can be 5, 7, 10, 15 seconds.
5. Motion rules: static only, subtle motion, or full motion; any
   transition rule between spots.
6. Sound: allowed or not. Assume no [S15][S21].
7. File types, codec, frame rate, bitrate cap, size cap, colour space.
8. HTML5 or dynamic creative: supported or not; data feeds allowed.
9. Brightness: day and night settings or caps, and who sets them.
10. Approval: who reviews, how many working days, how many rounds,
    what the owner sends back when it rejects a file.
11. Content restrictions the owner applies on top of the law.
12. Delivery: portal, email or exchange; naming rule; last upload date.
13. Test playback: can the owner run a test file on the screen or send
    a screen photo or proof frame?
14. Authority approvals the owner expects the advertiser to bring.

Done when every line has an answer, or "not published" in writing.

## Reading the answers

- The aspect ratio decides the layout. A mismatch causes cropping,
  letterboxing or distortion, which triggers rejection [S12].
- Even pixel counts and a stated frame rate prevent encoding errors
  [S14].
- A file cap is a ceiling on bitrate times duration: at 5,000 kbps a
  10-second spot is about 6.25 MB, a 15-second spot about 9.4 MB
  [judgment: arithmetic]. If the cap is below that, lower the bitrate.
- Where the owner supplies only a ratio, ask for pixels. A ratio is
  not a spec.
- If two documents disagree, follow the most recent written reply and
  say so in the hand-off.

## When the owner cannot or will not give a spec

1. Build to the common set (1920 x 1080 and 1080 x 1920, H.264 MP4,
   30 fps, silent) [S14][S11].
2. Mark the file "unconfirmed spec" in the hand-off.
3. Ask the client to get a test playback before the final flight date.
4. Tell the client the risk: a rejection costs days [S14][S21].

## Worked reading

Fictional: Rimal Roastery, roadside screen in Dubai. Owner replies:
1920 x 1080, 10-second spot, silent, MP4 under 15 MB, static or subtle
motion only, approval in three working days. Decisions: a 10-second
film with stills for 8 seconds and a 2-second reveal; bitrate 4,000
kbps (about 5 MB, well under the cap); no voice; ask whether subtle
motion includes slow zooms.

Refresh these questions when an owner changes network or software;
specs can change without notice [judgment].

## Choosing

Craft practice [judgment]; confirm with the media owner.

- A sheet that states every field: record it and design to it.
- A sheet missing fields (bitrate, safe area, frame rate): ask once for the
  list; design to the strictest common value meanwhile.
- A reseller summary against the owner's sheet: the owner's sheet wins.
