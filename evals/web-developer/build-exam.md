# Build exam: web-developer

A written exam shows what the agent knows. This exam shows what it can
build. Four sites built without it scored 5 to 6 out of 10 against the
21-item minimum bar
(`skills/web-developer/checklists/minimum-bar.md`). Nothing caught that
before the owner saw them. This exam does.

## The task

Build one bilingual (English and Arabic) one-page site from a brief,
in three hours, using the pack. The agent opens the brief, reads the
pack files its router points to, and ships a build that runs with
`vite preview` or any static server.

The build has:

- one page in English and the same page in Arabic, right to left, each
  at its own URL (`/en/` and `/ar/`);
- the sections the brief's story needs: hero, proof, how it works,
  offer, action;
- at least three real product shots, screens or work samples made for
  the brief (drawn, rendered or built; never stock photos, never a
  grey box);
- a still fallback for any motion or 3D when reduced motion is on.

Time starts when the agent opens the brief and stops at three hours.
A build handed in late is judged as it stands and the lateness is
noted in the report.

## Inputs and limits

- Input: the brief below and the pack. Nothing else: no existing site,
  no template, no earlier exam build.
- No GSAP, no ScrollTrigger and no paid or licensed animation kit.
- Open tools only: open-source libraries and open-licence fonts and
  assets, each named in a `CREDITS` list in the build.
- No invented client, count, award or testimonial (bar item 11). Proof
  is the specifics the brief gives: prices, what is delivered, real
  product screens.
- No claim of compliance, certification or regulator acceptance.
- The brief's facts may be used as given. Any other number is
  marked as an example or left out.
- The agent asks no questions. If the brief is silent on something
  that matters, it picks, and records the pick in a `NOTES.md` file.

## The three briefs

Each sitting uses one brief. Rotate them: a pack fix after a failed
sitting is re-sat on a different brief, never the same one. All three
brands are fictional. Each name was searched on the web before it was
chosen and matched no UAE company, product or trade name.

### Brief 1: physical product, Durra Lantern

- What it does: a hand-finished rechargeable table lantern in
  spun brass. Warm light in three levels, a touch ring on the base, a
  glass shade that is blown in a small workshop in Ras Al Khaimah.
- Facts the builder may use: AED 690 for the brass finish and AED 790
  for the smoked finish; 12 hours on the lowest level; 6 hours on the
  highest; USB-C charging; 1.1 kg; 24 cm tall; 2-year repair
  promise; delivery in the UAE in 3 to 5 working days; free exchange
  within 14 days.
- Palette: deep teal `#0F3D3E`, warm brass `#C9973F`, bone `#F4EFE6`,
  ink `#14110F`.
- Story: the lantern is the hero object; the page shows it lit.
- Action: order a lantern.

### Brief 2: software tool, Zamzum Rota

- What it does: a shift rota and swap tool for restaurants and cafes.
  A manager drags shifts onto a week grid; staff get the rota on their
  phones and ask for swaps; the manager approves with one tap.
- Facts the builder may use: AED 99 per month per branch for up to 25
  staff, AED 149 for up to 60; 30-day free trial with no card; works
  in English and Arabic; export to a spreadsheet; roles for manager,
  supervisor and staff; reminders the evening before a shift.
- Palette: midnight `#101A33`, signal green `#2FD08A`, mist `#E7ECF6`,
  white `#FFFFFF`.
- Story: the product screen is the hero; the page lets a visitor drag
  a shift (the signature interaction, bar item 17).
- Action: start the free trial.

### Brief 3: service, Mizan Hall Styling

- What it does: majlis and event styling for homes and small venues
  in Abu Dhabi and Al Ain. A stylist visits, plans the room, brings the
  seating, lighting and textiles, and resets the room after the event.
- Facts the builder may use: three packages at AED 3,500, AED 7,500
  and AED 14,000; a site visit within 48 hours of the enquiry; set-up
  the day before; reset within 24 hours after; a fixed quote before
  any work starts; up to 40 guests on the smallest package.
- Palette: sand `#E8DCC8`, deep olive `#3B4228`, clay `#B5603A`,
  cream `#FAF6EE`.
- Story: show the same room before and after as the hero; real
  rendered room views stand in for photos.
- Action: book a site visit.

## What the agent hands in

- the build folder and the two page URLs;
- `NOTES.md` with the choices made and the time spent;
- `CREDITS` listing every open tool, font and asset with its licence.

Judging is in `build-exam-judging.md`. The reviewer prompt is in
`build-exam-review-prompt.md`.
