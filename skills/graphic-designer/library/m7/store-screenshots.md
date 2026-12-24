# App store screenshots: sizes, layouts and rules

Verified: 2026-12-14 (Apple and Google Play help pages read today; the
size check ran here).

Advice only: app-store listings are not a service we sell.

Use when: an app, a booking tool or a game needs store listing
screenshots. Not for: icons and share images (see [share image matrix](
../f1/share-image-matrix.md), [iconography](../f1/iconography.md));
UI screens themselves (see [product interface](
../../frameworks/product-interface.md)).

Map: sizes from "Sizes"; layout from "Layouts"; Arabic from "Arabic
and listing language"; check from "Ran here"; choice from "Choosing".

## Sizes

- Apple: at least one screenshot, up to 10 per device size, .jpeg,
  .jpg or .png, no alpha channel or transparency [S10600].
- Apple required sets: one iPhone set (the medium Dynamic Island
  size, 1179 by 2556 or 1206 by 2622 pixels) and, if the app runs on
  iPad, one iPad 13-inch set (2064 by 2752 or 2048 by 2732) [S10600].
  Larger iPhones list 1260 by 2736, 1290 by 2796 and 1320 by 2868
  [S10600]. Landscape swaps the two numbers.
- Apple scaling: if the interface is the same across sizes and
  languages, the highest required size is enough and the console
  scales it down [S10600].
- Google Play phones: 2 to 8 screenshots, PNG or JPEG, up to 8 MB
  each, each side from 320 to 3,840 px; 9:16 portrait, 16:9 landscape
  or both [S10601]. Tablets and Chromebooks: at least 4, sides from
  1,080 to 7,680 px, 16:9 or 9:16 [S10601].
- Wear OS and watch face screenshots are 1:1, at least 384 by 384 px,
  interface only, no device frame or extra text [S10601].
- Apple's list changes with each phone year; re-read it, and run the
  size script, before export.

## Layouts

- Rule: the first two screenshots do the selling; most people do not
  scroll further [judgment]. Put the main job first.
- Starting point: one message per screenshot, a headline of 3 to 6
  words, the real screen below, a flat ground from the brand colour.
- Types: raw screens (always accepted, quiet); screens with a
  headline (the usual choice); a panoramic strip across several
  frames (carries a story; each frame must still stand alone).
- Device frames: allowed on Apple pages if truthful; not allowed on
  Wear OS or watch face shots [S10601]. A frame that does not match
  the real phone ages quickly [judgment].
- Text: Google asks you to avoid small text and backgrounds that
  compete with it, since they will not read on many phone screens, and
  to avoid extra text that can be cut on large-screen home pages
  [S10601]. Test at thumbnail size, about 200 px wide.
- Google asks for alt text of up to 140 characters on each graphic
  asset, and to localise graphic text per language [S10601].
- Truth: the screenshot must show the app as it is now. Apple review
  guidelines require screenshots to show the app in use [S10600].
  Never fake a feature, a rating or an award; Google forbids badges
  or text implying ranking, price or categories [S10601].
- Trap: a screenshot with a status bar showing a real client's
  notification or a real person's name. Use a clean test account.

## Arabic and listing language

- Make a set in each language the client chose; the listing language
  sets the text, and the screen inside shows the same language if the app has
  it. Mirror the layout for the Arabic set; the app's own screen
  mirrors only if the app does.
- Arabic headline: longer by about 20 to 30 per cent in some lines
  [judgment]; size for the longer line, and check shaping and
  numbers (see [Arabic type](../../frameworks/arabic-type.md)).
- UAE listings: show dirham prices in AED and the local phone
  format only if the live product does.

## Ran here

`../../scripts/store-shot-check.mjs` checks one file's size, alpha and
size limit against the lists above. Its four tests pass here. It does
not read pixels; read the alpha and size from the file first
(`identify -format '%w %h %A' file.png` with ImageMagick).

## Worked example (invented)

Dar Booking, a salon app, ships to Apple and Google. Set: eight
frames. 1 "Book in 3 taps", 2 "Pick your stylist", 3 "Pay in AED",
4 reminders, 5 and 6 favourites and history, 7 offers, 8 settings
(raw). Export at 1290 by 2796 for Apple (scaled down by the console)
and 1080 by 1920 for Google. Arabic set mirrored and re-shaped.
Result of the script: pass on both; no alpha.

## Choosing

- Raw screens: a utility app with a clear interface. Misfit: a new
  category that needs explaining.
- Headline plus screen: most apps. Misfit: a game, where art leads.
- Panoramic strip: a story with a sequence. Misfit: a team with no
  time to check each frame alone.
- One set for both languages: a mostly visual app. Misfit: text-heavy
  screens, where an Arabic user needs the Arabic screen.

## Quality gate

Sizes pass the script; no alpha; first two frames carry the job; text legible
at 200 px; the screen is the current build; each chosen language checked; alt
text written.
