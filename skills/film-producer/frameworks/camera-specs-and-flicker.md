# Camera bodies: rates, codecs, media, temperature, licences

Read to write the camera line of a plan, to check a frame rate before
it is promised, and before a high-speed shot. Flicker and light
quality moved to [flicker and TLCI](flicker-and-tlci.md). Sources
[S38800] to [S38802] (read 2026-12-14) and [S34200], [S34201] are in
[sources](../sources.md). Judgement is marked [judgment].

## Rules first

1. A frame rate in a plan is a maximum for one recording format, one
   codec and one drive. Write all three beside it, never "120 fps".
2. Advice to a client's own crew only (we hire and film nothing): only the
   licences installed on their body count. A rate that needs a licence the hire
   house has not
   installed is not in the plan. Tell the client's crew to ask their hire
   house; we name no hire line and book nothing.
3. A drive caps ARRIRAW before the body does (tables below).
4. Above 120 fps, or 90 fps in 4.6K and 3.3K modes, the ALEXA 35 Xtreme loses 5
   C of operating ceiling
   (table below): state the venue's ambient temperature in the plan.
5. Expose in whole light-pulse periods; test on the venue's light
   ([flicker and TLCI](flicker-and-tlci.md)).
6. A body not in this file needs its maker's page read before a
   figure is written. Read today: ALEXA 35, ALEXA 35 Xtreme, ALEXA
   Mini LF (all ARRI).

## Body summary [S38800] [S38801] [S34201]

Common: shutter 5.0 to 356 degrees (ALEXA 35 and Xtreme also 1 s to
1/8000 s); storage -30 to +70 C; 95% humidity max, non-condensing.

- **ALEXA 35**: S35 4608 x 3164; sensor 0.75 to 120 fps; operating
  -20 to +45 C; ARRIRAW, ProRes 4444 XQ, 4444, 422 HQ; pre-record up
  to 20 s (licence).
- **ALEXA 35 Xtreme**: same sensor; 0.75 to 660 fps; operating -20 to
  +45 C, but -20 to +40 C above 120 fps, or above 90 fps in 4.6K and
  3.3K modes; adds ARRICORE; pre-record up to 5 min (licence).
- **ALEXA Mini LF**: LF 4448 x 3096; sensor 0.75 to 90 fps, and 100 fps in the
  2.8K S35 16:9 format alone (both on the maker's page, read 2026-12-24);
  operating -20 to
  +45 C; ARRIRAW, ProRes 4444 XQ, 4444, 422 HQ; no pre-record.
- **Media** (both ALEXA 35 bodies): Codex Compact Drive 1 TB
  (CA08-1024), 2 TB (CB16-2048), Compact Drive Express 1 TB
  (CP08-1024, ProRes only). The Mini LF takes Codex Compact Drives.

The ALEXA 35 page says the body is replaced by the Xtreme [S38800].
Drives: the Express drive has the 1 TB drive's fps range and records
ProRes only; ARRIRAW (and ARRICORE on the Xtreme) need a 1 TB or
2 TB Compact Drive [S38800] [S38801]. Temperature figures are the
maker's page; the ALEXA 35 page prints one range with no derating:
ask the hire house for the manual's figure and say the page is silent.
IP 51 (splash and dust proof) is printed for both ALEXA 35 bodies.

## Licences (ALEXA 35 and Xtreme Base bodies) [S38800] [S38801]

Each installs for 7 days, 30 days, a year or for good on the ALEXA 35
[S38800]; the Xtreme page says weekly, monthly, yearly or permanent
[S38801]. Base body: ProRes up to 60 fps in 16:9 and 2:1 formats (4K
16:9, 4K 2:1, 3.8K 16:9 UHD, 2K 16:9 S16) [S38800].

| Licence | What it unlocks |
|---|---|
| High Speed | maximum rates of every enabled format |
| ARRIRAW | ARRIRAW recording, all installed formats |
| Open Gate/Anamorphic | Open Gate and anamorphic formats (below) |
| Look | ARRI Textures, Look Library (87 looks), custom colour management |
| Pre-record | buffer added to the start of each clip |
| Premium | all five above |
| Multicam | optional |
| High Frame Rate SDI | Xtreme only |

Formats it enables: 4.6K 3:2 Open Gate, 4.6K 16:9, 3.3K 6:5, 3K 1:1,
2.7K 8:9, with anamorphic de-squeeze [S38800].

A plan that names a format or rate above the base body is written as a note to
the client's crew, naming the licence their body needs.

## ALEXA 35: maximum fps by format and codec [S38800]

Printed as 1 TB drive / 2 TB drive; one number is the same on both.

| Format and codec | 1 TB | 2 TB |
|---|---|---|
| ARRIRAW 4.6K 3:2 Open Gate | 35 | 75 |
| ARRIRAW 4.6K 16:9 | 45 | 75 |
| ARRIRAW 4K 16:9 | 55 | 120 |
| ARRIRAW 4K 2:1, 3.8K 16:9 UHD | 65 | 120 |
| ARRIRAW 3.3K 6:5, 3K 1:1 | 55 | 100 |
| ProRes 4.6K 3:2 Open Gate | 60 | 60 |
| ProRes 4.6K 16:9 (4K container) | 75 | 75 |
| ProRes 4K 16:9 in a 4K container | 100 | 100 |
| ProRes 4K 16:9 in UHD, 2K, HD; 4K 2:1 | 120 | 120 |
| ProRes 3.8K 16:9 UHD, 2K 16:9 S16 | 120 | 120 |
| ProRes 3.3K 6:5 | 75 | 75 |
| ProRes 3.3K 6:5, 3.8K 2.39:1 anamorphic 2x | 90 | 90 |
| ProRes 3K 1:1 | 90 | 90 |
| ProRes 3K 1:1, 3.8K 2:1 anamorphic 2x | 100 | 100 |
| ProRes 2.7K 8:9, UHD 16:9 anamorphic 2x | 100 | 100 |

Trap: a 1 TB drive stops ARRIRAW 4K 16:9 at 55 fps; a plan for 120 fps
raw writes a 2 TB drive. Trap: ProRes 4K 16:9 holds 100 fps in a 4K
container and 120 fps in UHD, 2K or HD containers.

## ALEXA 35 Xtreme: maximum fps by format and codec [S38801]

Printed as 1 TB / 2 TB drive; a third figure (starred) needs Sensor
Overdrive: 11 stops of dynamic range, base sensitivity EI 1600,
controlled light only [S38801].

| Format and codec | 1 TB | 2 TB | Overdrive |
|---|---|---|---|
| ARRIRAW 4.6K 3:2 Open Gate | 35 | 80 | |
| ARRIRAW 4.6K 16:9 | 45 | 95 | |
| ARRIRAW 4K 16:9 | 55 | 125 | |
| ARRIRAW 3.8K 16:9 | 65 | 140 | |
| ARRIRAW 3.8K 2.39:1 | 85 | 190 | |
| ARRIRAW 3.3K 6:5 | 55 | 120 | |
| ARRIRAW 2K 16:9 S16 | 230 | 330 | |
| ARRIRAW HD 16:9 S16 | 260 | 330 | |
| ARRICORE 4.6K 3:2 Open Gate | 80 | 120 | 165 |
| ARRICORE 4.6K 16:9 | 100 | 150 | 200 |
| ARRICORE 4K 16:9 | 125 | 150 | 210 |
| ARRICORE 3.8K 16:9 | 145 | 150 | 240 |
| ARRICORE 3.8K 2.39:1 | 195 | 240 | |
| ARRICORE 3.3K 6:5 | 120 | 120 | 210 |
| ARRICORE 2K or HD 16:9 S16 | 330 | 330 | 660 |
| ProRes 4444 4.6K 3:2 Open Gate | 90 | 120 | |
| ProRes 4444 4.6K 16:9 | 110 | 150 | |
| ProRes 4444 4K 16:9, 4K container | 135 | 150 | |
| ProRes 4444 4K 16:9 UHD, 2K, HD | 150 | 150 | |
| ProRes 4444 3.8K 16:9 | 150 | 150 | |
| ProRes 4444 3.8K 2.39:1 | 210 | 240 | |
| ProRes 4444 3.3K 6:5 (3.3K or 3.8K ana.) | 120 | 120 | |
| ProRes 4444 2K or HD 16:9 S16 | 330 | 330 | |

Full dynamic range (17 stops) holds to 330 fps; above it the shot is
an Overdrive shot and the plan says so [S38801]. The 330 fps rows are
ARRI's table; whether a 660 fps shot suits the light is a test.

## ALEXA Mini LF (large format, 4448 x 3096) [S34201]

No pre-record, no intervalometer. The page lists no licence for frame
rate: the ceilings below are the body's. Shutter ceiling for both
bodies is 356 degrees, which at 24 fps is 1/24.3 s.

| Format | Max fps |
|---|---|
| 4.5K LF 3:2 Open Gate | 40 |
| 4.5K LF 2.39:1 | 60 |
| 4.3K LF 16:9 | 48 |
| 3.8K LF 16:9, 2.8K LF 1:1, 3.4K S35 3:2 | 60 |
| 3.2K S35 16:9, 2.8K S35 4:3 | 75 |
| 2.8K S35 16:9 | 100 |

Slow motion on the LF costs sensor area: 100 fps is only in the 2.8K
S35 crop. Open gate tops out at 40 fps, below the 48 fps of the
high-frame-rate looks in [format-and-look](format-and-look.md).

## Worked case: a 2-second action at 24 fps playback

Brief: 10 seconds of slow motion at 24 fps from a 4K 16:9 frame, shot
in a 38 C car park. Ask for 120 fps (5x slower).
1. Format and codec: ProRes 4K 16:9 in UHD: 120 fps on either drive
   [S38800]. In a 4K container the ceiling is 100 [S38800].
2. Licence: a Base ALEXA 35 stops at 60 fps; the plan lists the High
   Speed licence, 7 days [S38800]. Only if the house has it installed.
3. Temperature: 38 C is under +45 C. On an Xtreme at 120 fps or less
   the +45 C ceiling holds; above that, or above 90 fps in 4.6K and 3.3K modes,
   it is +40 C [S38801].
4. Flicker: lamp type and E come from the next file.
Done when the line reads: "ALEXA 35, ProRes 4444 XQ, 4K 16:9 UHD, 2 TB
drive, 120 fps, High Speed licence needed (the client's crew confirms it)."

## Checks

1. Every camera line names format, codec, drive and fps. Done when no
   row says a bare number of fps.
2. Every row above the base body's fps names the licence and the
   house's confirmation it is installed. Done when the client's crew has
   confirmed each.
3. Every Xtreme row above 120 fps, or 90 fps in 4.6K and 3.3K modes, names the
   venue's ambient
   temperature against +40 C. Done when none is blank.
