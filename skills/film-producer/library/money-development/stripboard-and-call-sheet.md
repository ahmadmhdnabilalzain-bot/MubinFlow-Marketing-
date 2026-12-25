# Playbook: stripboard, day-out-of-days and the call sheet

Advice only: not a service we sell (until talent signs up).

Verified: 2026-12-14. T12, T43, T22. A call sheet carries the day's
schedule, scenes, locations, contacts, transport, safety notes,
weather, sunrise and sunset, hospital, meals and department needs
[S7302]. The stripboard is a plain-text table here; no paid
scheduling tool is needed. [judgment]

## When to use, and when not

Use for any shoot of more than one scene or one location. Not for a
single-take phone job.

## Brief to hand-in

1. **Break down the script or shot list.** One row per scene: id,
   interior or exterior, place, day or night, cast, props, vehicles,
   special needs (drone, water, crowd), pages or seconds.
2. **Make strips.** One strip per scene, same columns, so strips can
   be sorted. Write them as lines in a file, one per scene.
3. **Order the days.** Group by location, then by light (exterior
   day scenes in the golden windows of `uae-shoot-windows.md`), then
   by cast availability, then by company moves. A move costs time:
   count it.
4. **Day-out-of-days.** A grid of cast and key items against days:
   S start, W work, H hold, F finish. A person is on the call sheet
   only on their days; holds are paid or not as the agreement says
   (`talent-and-buyout-terms.md`).
5. **Float.** Put the weather-sensitive scene on day one with a
   cover scene; put the hardest scene early in the day.
6. **Issue the call sheet** the day before, to every person on
   it, by the channel the crew uses.

## The call sheet, field by field

- Film, client-safe title, date, day n of N, unit call time.
- Sunrise, golden hour, sunset (from `scripts/sun-times.mjs`), and
  the forecast of that day.
- Locations with map link and parking; permit number and the name
  of the holder; fallback location.
- Schedule by time: scene, description, cast, notes.
- Cast list with call times, make-up and wardrobe times.
- Crew call times by department.
- Department notes (special kit, props, safety).
- Transport, meals and prayer-time breaks.
- Nearest hospital and its address; the safety officer's number.
- Radio channel plan and who holds the keys.
- Next day's call, if known.

## Radio and set protocol

- Channel 1 for the first assistant director and department heads.
- "Standing by" before a take, "rolling" for camera, "action" from
  the director only; "cut" from the director or a safety call.
- Anyone may call "stop" for a safety reason; the first assistant
  director repeats it on the radio.
- No private calls on the main channel.

## Rules

1. **Company-move rule.** Count minutes for every move, with load
   and unload; a day with two moves loses an hour or more.
   [judgment]
2. **Cast-day rule.** No person is called before the scene they are
   in unless make-up needs it.
3. **Meal rule.** Plan a meal break and a prayer break in the
   schedule; the crew's own terms decide the interval.
4. **Heat rule.** In the hot months, the call time is before sunrise
   and the exterior ends before midday; see `uae-shoot-windows.md`.
5. **Permit rule.** The call sheet is released only when each permit
   has a copy and a fallback; see `drone-and-permit-lead-times.md`.
6. **Version rule.** Each issue has a version number and time; the
   latest is the only one in use.

## Choosing

- **Stripboard by location** fits a shoot with distant places. It
  does not fit a one-room job.
- **Stripboard by cast** fits an expensive person on a short
  term. It does not fit a crowd scene.
- **Light order** fits exteriors. It does not fit interiors.
- **One-page call sheet** fits a small crew. It does not fit a
  shoot with a drone, stunts or children.

## Worked example (invented)

Najd Date Co., two days, farm and packing room. Day 1: farm exterior
at the golden window, move, then packing room; day 2: pick-ups and
close-ups. The day-out-of-days shows the packer on both days and the
farmer on day 1 only; the call sheet for day 1 lists sunrise, the
hospital and the permit holder.

## Run here

`scripts/sun-times.mjs` for the date and place on the call sheet.
No scheduling tool was used.
