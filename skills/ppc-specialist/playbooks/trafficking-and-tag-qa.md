# Playbook: trafficking and tag QA

Verified: 2026-12-10

## Trigger

A signed IO or an approved display, video or rich-media plan is
ready, and creative and tags must be loaded, tested and set live
through an ad server or a publisher.

## Inputs

Signed IO, approved creative, click-through URLs, tracking plan,
[campaign build](../templates/campaign-build.md).

## Steps

1. Build the traffic sheet from the IO and plan: one row per placement
   with creative name and size, click-through URL, start and end dates,
   rotation or sequence, weighting, frequency cap, targeting, notes.
   Done when every IO line has a row.
2. Set the ad server hierarchy: advertiser, campaign, site,
   package, placement, creative. A package is placements that share
   schedule and price; a roadblock holds one brand on a page.
   A child cannot start before its parent starts.
3. Decide tag ownership and write it down (see
   [direct buys](direct-publisher-buys.md)).
4. Check the creative files: size, weight, formats, a visible border or
   background so the ad does not blend into the page, required URL or
   legal text, a version in each language the client chose (5bf), no
   placeholder text.
   Video: VAST-compliant, correct duration and aspect ratio; interactive
   units use SIMID, because the older interactive standard (VPAID)
   is deprecated [S312].
5. Add the macros: a cache-buster (a random or timestamp value in the
   tag, so the browser asks again each time), the click tracker, the
   time zone and any consent string. Most tags lack a cache-buster
   by default [S305].
6. Add verification: viewability and invalid-traffic measurement
   through an Open Measurement SDK compliant vendor for apps and
   video, and check the vendor tag is in the same creative
   [S313]. A paid vendor we do not have needs the owner first.
7. Test (tag QA):
   1. Open a test page and implement the tag.
   2. Confirm the creative loads at the right size.
   3. Take a screenshot.
   4. Click: the right landing page opens, with parameters intact
      ([UTM convention](../../measurement/SKILL.md)).
   5. Repeat on Chrome, Safari and a UAE-common Android in-app browser,
      desktop and mobile, pages in each language of the order.
   6. For action campaigns, run a test conversion and confirm it
      records ([tracking check](tracking-check.md)).
   7. Confirm impressions, clicks and the conversion show in the
      reports of the ad server and the publisher.
   Done when each step has a screenshot or a log line.
8. Check the tag for common faults: wrapped or edited tag, duplicate
   tags across page sections, a click tracker placed as an impression
   tracker [S302].
9. Go live with the publisher: confirm the status, and load the live page
   in several browsers; check high-impact units (takeover, pre-roll) by
   an automated page load and screenshot. Pull a report to confirm that
   impression and click calls both fire; data can lag a day.
10. Notify all parties in writing: live time, first checks, who watches.
    Standard terms ask the publisher to confirm delivery started within
    two business days of the start date [S308].

## Decision points

- Tag breaks after launch: pause the unit, send the screenshot at once,
  ask for a fix inside one business day, claim the days lost
  ([make-goods](../frameworks/make-goods.md)).
- Tag built by a vendor and unfixable: return it for replacement.
- Wrong message live: screenshot, pause, then tell the account lead and
  client in writing; the wrong ad in front of the public is a brand
  risk, not a footnote.
- Video through a publisher: check the player supports the VAST
  version in use; CTV units may need the newer CTV additions [S312].

## Quality gate

[IO and traffic sheet checklist](../checklists/io-and-traffic-sheet.md)
passed; first live check with a screenshot; both counters recording.

## Output

Traffic sheet, QA log with screenshots, launch note in the optimisation
log.

## Failure modes

- Testing only the creative and not the click: a broken URL burns the
  flight.
- Counting a view-through as a sale
  ([attribution](../frameworks/attribution.md)).
- A tag with a time-zone or day-part setting that differs from the IO.
- Changing a creative in flight with no log, then comparing blind.

## Effort

Half a day per publisher; a second day when the first test fails.
