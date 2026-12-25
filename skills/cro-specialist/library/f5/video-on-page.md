# Video on a landing or product page

Verified: 2026-12-14 on web.dev [S18114]: `loading="lazy"` on a video
keeps the poster and the media from loading until near the viewport,
and does not replace `poster`, `preload` or `autoplay`; browsers
without support ignore it, so the poster loads at once and `preload`
decides the rest; avoiding autoplay leaves control with the visitor.

Use when a client wants a hero video, a product video or a testimonial
film on a page, or when a page with video is slow or its video is
unwatched. Making the video is for the video agents; this file decides
whether, where and how it sits on the page.

Decision rule: video earns a place only when it answers a question text
and images cannot (how it works, what it feels like, who is behind
it), and it must never be the cause of a slow first screen.

Map: when to use it from "Does the page need it"; build rules from
"Page rules"; measuring from "Testing video"; choice from "Choosing".

## Does the page need it

Use video for: a service people cannot picture (a procedure, a
fit-out), a product whose use or size is unclear (a garment moving, a
machine running), a founder or clinician introduction for a trust-led
choice. Skip it for: a simple product with clear photos, a price-led
offer, any page that must load in under 2 seconds on 4G for paid
traffic [judgment]. Starting point: one video, below the first screen,
under 90 seconds, with captions. Depart: a hero background loop only when
the brand's image carries the sale (hotel, real estate) and the
file is small.

## Page rules

1. User-started playback is the default: no autoplay with sound.
   Avoiding autoplay leaves control with the user [S5536].
2. Use a poster image and `preload="none"` so the video file does not
   load until needed [S5536][S5537]. Where the poster is the
   largest element on the first screen, preload it with high fetch
   priority [S5536].
3. Add `loading="lazy"` for videos below the fold; it defers even the
   poster and preload until the video nears the viewport [S5537][S5538].
4. A muted autoplaying loop must respect the reduced-motion setting
   [S5538]; give it a still fallback.
5. Captions in the page's language, and a transcript link. On Arabic
   pages, captions are Arabic and right-aligned; check the reader.
6. A hosted embed (video platform iframe) loads heavy scripts; load a
   thumbnail with a play button and load the player on click [judgment].
7. Keep the call to action beside the video and again after it.
8. Size: a hero loop aimed at about 1.5 MB at mobile width [judgment],
   counted for the first view only; check the speed budget in
   [page speed](../../frameworks/page-speed-and-mobile.md).
   Done when the page passes the speed check with the video in place.

## Testing video

1. Hypothesis: "a 45-second clinician video above the booking form
   will lift bookings from paid social mobile visitors by 8 percent".
2. Arms: video versus the same slot filled by the best still image
   and text; same position and call to action.
3. Metrics: primary the booking or lead; secondary play rate, plays
   to 50 percent, and the Core Web Vitals; guardrail: first-screen
   load and bounce.
4. Read play rate honestly: a 10 percent play rate with a lift among
   players tells only that players differ (they chose to watch). Only
   the arm comparison counts.
5. Size with [test statistics](../../frameworks/test-statistics.md); below the
   floor, compare weeks and read [replay](
   ../../frameworks/session-replay-and-privacy.md). Trap: a video that
   pushes the form below the fold on a phone.

## Choosing

- Hero background loop: fits brand-led pages with a strong image and
  quick connections; fails a lead page for paid search.
- Click-to-play explainer: fits a considered service; the safe default.
- Testimonial film: fits trust-led choices; needs the person's written consent
  and a true story ([trust and
  proof](../../frameworks/trust-and-social-proof.md)).
- Product demo clip in the gallery: fits clothing, devices; short loops.
- No video: fits price-led, simple or speed-critical pages.
Failure modes: autoplay with sound; a 20 MB file in the first screen;
no captions for the many who watch muted; a video in English on an
Arabic page without subtitles. First check on a slow page: what loads
before the first paint, and is the video one of those requests?
