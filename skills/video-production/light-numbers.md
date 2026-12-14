# Light: numbers for planning

Verified: 2026-12-14 (computed; sources below).

Read for: where the sun is in the UAE by month, what distance and ND
filters do to exposure. Light itself is in [light.md](light.md).

The sun's height decides the quality of outdoor light, and in the UAE
it climbs fast. The table is the sun's position for Dubai (25.2 N,
55.3 E, UTC+4) on the 15th of each month, from the NOAA solar-position
equations, cross-checked against the Astral library, which agreed to
within a minute for sunrise and sunset in January, June and December
[S13927]. "6 degrees" is the end of the low, warm light; "60 degrees"
is the start of hard top light, which the sun never reaches from
October to February.

| Month | Sunrise | Sun at 6 deg | Sun at 60 deg | Sun back to 6 deg | Sunset |
|---|---|---|---|---|---|
| Jan | 07:06 | 07:40 | never | 17:17 | 17:50 |
| Mar | 06:30 | 07:00 | 11:41 to 13:17 | 17:58 | 18:28 |
| Jun | 05:29 | 06:02 | 10:08 to 14:31 | 18:37 | 19:10 |
| Sep | 06:05 | 06:35 | 10:49 to 13:40 | 17:54 | 18:24 |
| Dec | 06:57 | 07:31 | never | 16:58 | 17:32 |

- The low, warm light lasts about 33 minutes after sunrise and before
  sunset, not an hour: plan the exterior shots to start 10 minutes
  before it and prepare the frame in advance.
- In June the sun stands above 60 degrees for four hours, 10:08 to
  14:31, with a noon height of 88 degrees: faces under it get dark
  eye sockets and white clothing blows out. Move indoors, to shade
  or to a covered entrance in that window.
- December and January never see the hard window (the noon height is
  42 to 44 degrees), so midday shooting is fine in winter: the
  advice to avoid midday is a summer rule.
- Re-run the sun for the actual date and site on the day of the
  shoot (an app or the NOAA solar calculator [S13927]); the table is
  a planning aid for the middle of each month.

Distance and brightness: light from a small source follows the
inverse square law, so doubling the distance loses 2 stops (a
quarter of the light), tripling it loses 3.2 stops, and 1.5 times
the distance loses 1.2 stops. Moving a lamp from 2 m to 1 m gains 2
stops: it is the cheapest brightness there is, and it also makes the
light softer [S34][judgment].

ND filter strengths by their names: ND 0.3 is 1 stop (50% of the
light), 0.6 is 2 stops (25%), 0.9 is 3 stops (12.5%), 1.2 is 4 stops
(6.25%), 1.8 is 6 stops (1.6%), 3.0 is 10 stops (0.1%). A 180 degree
shutter at 25 fps wants 1/50 s: in bright sun a phone or camera at
base ISO may need 4 to 6 stops of ND to hold f/2.8 at 1/50 s
[judgment]; test the clip, since the sun's brightness differs by
the hour.
