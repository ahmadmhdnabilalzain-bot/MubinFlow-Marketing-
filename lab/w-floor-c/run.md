# w-floor-c: live run record (2026-12-17)

Real tools, real sites, one day. 102 candidates for seven sectors were captured
with `node tools/capture.mjs <url>` (desktop and phone; stdout in captures.txt)
and timed with our own Chromium script (Playwright 1440 px and iPhone 13, no
throttling, from the session's datacentre link). Each kept site was then walked
again: a cookie bar closed, four desktop and three phone frames taken, the phone
menu opened, type, colour, header, button, focus, hover, motion rules and
reduced-motion behaviour read from the live page. The pictures were looked at
and deleted; none is committed.

Speed: the first pass ran five pages at once, so its numbers are only a screen.
The 31 kept and speed-dropped sites, and 9 more, were re-timed one at a time
(measurements.json). Layout shift is given at load (no scroll) and through a
scripted scroll; the first is the web-vitals figure, the second shows late-
loading blocks. A 403 or 502 means the site refused or the proxy failed; those
sites were not studied.

Counts per sector (kept, looked at):

- beauty-salons: 3 kept, 17 looked at
- fitness-wellness: 3 kept, 13 looked at
- hotels-hospitality: 3 kept, 18 looked at
- travel-tourism: 3 kept, 12 looked at
- education: 3 kept, 12 looked at
- automotive: 3 kept, 14 looked at
- home-services: 3 kept, 16 looked at

Deviation from the brief (reported to the lead). The brief names skills/web-
developer/library/floor/added/<sector>.md and added/sources-c.md. The pack
standard allows only library/<group>/<file>.md (one level below library), and
validate-pack fails a third level. The files are therefore flat:
library/floor/added-<sector-id>.md and library/floor/added-sources-c.md. The
lead's registry and gate must use these names, or move them once the standard
allows it.

validate-pack on skills/web-developer passes every check except router: the
eight new files are not yet linked from the floor index, which the brief says is
not ours. Lines for the index, to paste into library/floor/index.md:

```
- [Added floor: Beauty salons](added-beauty-salons.md): read when
  the client is a hair, nail or beauty salon or barber.
- [Added floor: Fitness and wellness](added-fitness-wellness.md): read when
  the client is a gym, studio or spa.
- [Added floor: Hotels and hospitality](added-hotels-hospitality.md): read when
  the client is a hotel, resort or serviced flat.
- [Added floor: Travel and tourism](added-travel-tourism.md): read when
  the client is a tour operator, agent or attraction.
- [Added floor: Education](added-education.md): read when
  the client is a school, nursery, training centre or tutor.
- [Added floor: Automotive](added-automotive.md): read when
  the client is a dealer, garage or car rental.
- [Added floor: Home services](added-home-services.md): read when
  the client is cleaning, maintenance, pest control or movers.
- [Added floor: sites looked at](added-sources-c.md): read when
  asked why a floor site was kept or dropped.
```

Guard: tools/floor-added.test.mjs (7 tests) checks three kept sites per sector,
no owner site, every point studied, a floor of three to six items, a measured
speed line, every candidate listed with its verdict, no pictures. Seven planted
faults, each caught and then removed: planted-faults.txt (rerun with
plant-faults.sh).

Cost: no paid model calls. Three firecrawl_search queries (about 6 credits, not
through usage.mjs, because they are an outside search tool) found candidates on
Awwwards pages.
