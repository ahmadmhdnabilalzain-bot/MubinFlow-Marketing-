# Day-part and weather content

Verified: 2026-12-10

Use when the message should change by hour, heat, rain or an event, on
digital faces only. Static boards cannot change.

## Three ways to change a message

1. Scheduled versions: the owner plays version A in the morning and
   version B in the evening. All files exist in advance; IAB calls
   this linear content with scheduling [S11].
2. Triggered versions: a data feed (weather, sports score, stock level)
   switches between pre-approved files when a threshold is met [S11]
   [S20].
3. Dynamic creative: HTML5 pulls live values (the temperature, a price)
   into one layout; support and approval vary by owner [S12][S14].

IAB names three data kinds: player data (location, date and time,
player ID), third-party feeds (weather, scores, travel) and the
brand's own data (price, stock) [S11].

## Rules that hold

- Every variant is a file the owner approves before it plays; owners
  need "eyes-on" approval of each creative [S14]. Plan approvals for
  every variant, not for the campaign once.
- Programmatic exchanges lock the file to the first bid; you cannot
  swap a file behind a tag, and HTML5 or tags that animate usually need
  pre-approval [S14][S12].
- Match the creative to the trigger and name the place: whether weather
  is "hot" depends on where people live [S20]. For the UAE, a 38 degree
  trigger is routine in summer; use a band set from local data
  [judgment].
- Keep a default creative under every trigger, so a failed feed shows a
  normal ad [S20][judgment].

## UAE day-part logic (judgment)

- Commute peaks (roughly 7 to 9 am and 5 to 8 pm) suit road boards:
  short, bold, one action.
- Evening mall and waterfront dwell suits a richer frame.
- Ramadan moves attention to the late afternoon and after iftar; take
  dates and customs from the uae-market pack, then set the schedule
  with the owner.
- Friday midday and weekends change the road and mall mix. Ask the
  owner for a day-part profile of the exact face; do not infer it.

## Building a trigger map

1. List triggers and what each says. Example for Daleel Home Care
   (fictional, Abu Dhabi): 40 degrees or more: "Cool again today. Book
   an AC check."; normal days: default brand frame.
2. Write the threshold and the data source. Done when the owner agrees
   to the source and the refresh interval.
3. Build one file per band, same layout, same brand position.
4. Mark each file with its trigger in the name (see
   [Delivery playbook](film-delivery-playbook.md)).
5. Test the switch with the owner before the flight; ask for proof
   that each variant played.

## When not to trigger

- When the owner cannot show a working feed: use scheduled versions.
- When the claim is a price, offer or health benefit: the claim rules
  in compliance apply to each variant, and each needs approval.
- For a capacity-limited service such as Daleel's, a hot-day trigger
  can overload dispatch; tie the trigger to capacity and cap it
  [judgment; see fixture client constraints].

## Failure modes

- Variants that differ only in a number, shown at the wrong time.
  Detect: the owner's play log against the trigger log.
- A cold-weather ad in July because the feed fell back to the wrong
  city. Detect: spot checks in the first hour.
- One approval round for ten files, so the flight starts late.
