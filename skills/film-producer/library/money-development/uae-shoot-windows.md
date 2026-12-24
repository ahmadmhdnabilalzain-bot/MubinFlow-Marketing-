# UAE shoot windows by month: heat, humidity, light, rain

Advice only: not a service we sell (until talent signs up).

Verified: 2026-12-14. T40. Climate figures: Dubai Meteorological
Office and NOAA data as tabulated in [S7300]; light times computed
with `scripts/sun-times.mjs` (NOAA solar method [S7303]). Abu Dhabi
sits a little west and cooler; check its own forecast. Ramadan and
prayer times move with the lunar calendar: see `../../uae.md`.

## When to use, and when not

Use to choose the month and the hours of an outdoor or unconditioned
location shoot. Not a forecast: a week out, read the forecast of the
weather service and decide again.

## The month table (Dubai, long-term averages)

| Month | Day max C | Min C | Humidity % | Rain days | Sun h/day |
|---|---|---|---|---|---|
| Jan | 24.0 | 14.3 | 65 | 5.5 | 8.1 |
| Feb | 25.0 | 15.5 | 64 | 4.7 | 8.6 |
| Mar | 30.0 | 18.3 | 61 | 5.8 | 8.7 |
| Apr | 34.0 | 21.7 | 54 | 2.6 | 10.2 |
| May | 37.5 | 25.1 | 50 | 0.3 | 11.3 |
| Jun | 39.9 | 26.9 | 55 | 0.2 | 11.5 |
| Jul | 41.7 | 30.0 | 55 | 0.5 | 10.7 |
| Aug | 42.1 | 30.4 | 53 | 0.5 | 10.5 |
| Sep | 39.5 | 27.7 | 59 | 0.1 | 10.3 |
| Oct | 36.5 | 24.1 | 60 | 0.2 | 9.9 |
| Nov | 31.0 | 20.1 | 61 | 1.3 | 9.3 |
| Dec | 26.0 | 16.3 | 65 | 3.8 | 8.2 |

All from [S7300]. The humidity figure is an average; a coastal
morning can be above it [judgment].

## Sun windows (computed, Dubai, 15th of the month, UAE time)

| Month | Sunrise | Golden ends | Golden starts | Sunset |
|---|---|---|---|---|
| Jan | 07:07 | 07:40 | 17:18 | 17:51 |
| Mar | 06:29 | 06:59 | 17:58 | 18:28 |
| Jun | 05:29 | 06:02 | 18:38 | 19:11 |
| Sep | 06:05 | 06:36 | 17:54 | 18:24 |
| Dec | 06:57 | 07:31 | 16:58 | 17:32 |

Golden hour here means the sun between 6 degrees and the horizon.
Apply by reading `scripts/sun-times.mjs` for the exact date and place.

## Rules: rule, start, depart, trap

1. **Window rule.** Plan outdoor work in a month where the day maximum
   is under 35 C; that is November to April in the table. Start:
   November to March. Depart: April, or October (36.5 C), with a
   pre-dawn and late-day schedule. Trap: summer midday with talent in dress that
   traps heat.
2. **Hours rule.** From April to October, shoot outdoors from civil
   dawn to about two hours after sunrise and from about two hours
   before sunset to dusk; keep midday for interiors. [judgment]
3. **Heat rule.** Write a heat plan: water, shade, cooling, rest
   rule, who can stop the day; see `set-safety-and-offload.md`.
4. **Kit rule.** Hot cars and sun on a body can shut a camera down;
   shade it, keep spare batteries cool, and test before the day.
5. **Dust and haze rule.** Haze softens contrast and shifts colour;
   the grade is told. Dust and wind can ground a drone.
6. **Rain rule.** December to March has the most rain days; hold a
   cover set (an interior) and a weather call time.
7. **Light-time rule.** The call sheet carries the sunrise, golden
   hour and sunset of that date from the script above.
8. **Ramadan rule.** Working hours and meals change; the schedule is
   made with the first assistant director and the crew; see `uae.md`.

## Choosing

- **Winter outdoor shoot** fits a brief with exterior hero shots and
  people. It does not fit a brief that must look hot and hazy; shoot
  summer dawn or add the look in grade.
- **Pre-dawn and dusk windows** fit summer exteriors. They do not fit
  a talent with long dress changes or a crew of many.
- **Interior or studio** fits a summer brief. It does not fit a brief
  that needs the open city.
- **Generated exterior** fits a brief that needs a month with no
  shoot window. It does not fit a brief where the real place is the
  point.

## Worked example (invented)

Rimal Roastery wants a terrace scene in August. Day max is 42.1 and
humidity 53% [S7300]. The producer plans the terrace from 05:50 to
07:30 (sunrise 05:53 on 15 August), the interior roastery after 08:00,
and moves the actors' hot-weather dress to the interior.

## Run here

`scripts/sun-times.mjs` for the 15th of five months; table copied
from [S7300] on 2026-12-14. No forecast was read.
