# Google ads: search, Performance Max, Demand Gen, YouTube

Verified: 2026-12-14 (Google's per-campaign spec pages re-read)

Text limits count characters, not pixels, except where the page says
the ad may be shortened to fit. In Korean, Japanese and Chinese each
character counts as 2; Arabic and English count 1 each [S16].

## Responsive search ads (RSA)

The campaign-level language setting is removed from Search and AI Max
from late September 2026; matching follows the ad language. See
ppc-specialist frameworks/automation-controls.md.

- Headlines: up to 15, minimum 3; 30 characters each [S1].
- Descriptions: up to 4, minimum 2; 90 characters each [S1].
- Display path fields: 15 characters each [S1].
- Only Headline 1 and Description 1 are shown in full every time;
  others show when predicted to perform or when space allows [S1].
- Google may shorten text with an ellipsis; a Call asset can take
  the place of part of the text [S1].
- Wide letters can make a 30-character headline wider than the space
  on some browsers. For Arabic, preview at full limit [S1][judgment].
- Mandatory text (a legal line) belongs in Headline 1 or Description 1,
  pinned there. A pin to Headline 2 always shows on Search but
  Headline 2 may not show on Display [S30220]; never use Headline 3 or
  Description 2. See google-bidding-edges.md.
- Pin two or three variants per slot, not one: a single pin limits
  testing and can lower Ad Strength [S1].
- Keep a keyword whole inside one headline; if it exceeds 30
  characters, put it in a 90-character description [S1].
- On the Display Network Headline 2 may not show in some formats [S1].

## Re-read 2026-12-14 [S14471]
The Performance Max, Demand Gen and responsive display pages were read
again and match: PMax headlines 30 (3 to 15, at least one of 15 or
fewer), long headlines 90 (1 to 5), descriptions 90 (2 to 5), business
name 25; images 1.91:1 at 1200 x 628 (minimum 600 x 314, 5,120 KB),
1:1 at 1200 x 1200, 4:5 at 960 x 1200. Demand Gen headlines are 40
characters with at least one of 30 or fewer; its logo minimum is 144 x
144. Responsive display: headlines 30 (1 to 5), long headline 90, 1 to
15 horizontal images. RSA: 3 to 15 headlines, 2 to 4 descriptions. Each
character in Korean, Japanese and Chinese counts as 2.

## Search business information [S824]

- Business name: 25 characters, required. Logo: 1:1, 1200 x 1200
  recommended, minimum 128 x 128, one image, marked required in the spec.
- Business name in Performance Max must match the domain or the legally
  verified name, with no extra symbols or promotional text [S821].
  Advertiser verification supplies the legal name; see
  ppc-specialist google-policy-and-verification-uae.md.
- Search assets listing: final URL up to 2,048 characters [S824].

## Performance Max asset group

Text [S16]:
- Headlines: 30 characters; 3 to 15; 11 or more recommended; at
  least one at 15 characters or fewer.
- Long headlines: 90 characters; 1 to 5.
- Descriptions: 90 characters; 2 to 5; at least 4 recommended.
- Business name: 25 characters; must match the domain or the
  verified legal name; no extra symbols or promotional text.
- Call to action: one.

Images (JPG or PNG, 5 MB or 5120 KB maximum, up to 20) [S16]:
- Landscape 1.91:1: 1200 x 628; minimum 600 x 314.
- Square 1:1: 1200 x 1200; minimum 300 x 300.
- Portrait 4:5: 960 x 1200; minimum 480 x 600.
- Recommended counts: 4 or more landscape and 4 or more square images, 2
  or more portrait; 11 or more headlines, 2 or more long headlines, 4 or
  more descriptions [S821]. Minimum to publish is lower: 3 headlines, 1
  long headline, 2 descriptions.
- Final URL expansion: if on, Google can swap the landing page and
  generate a dynamic headline and description; the spec says so [S821].
- Square logo 1:1: 1200 x 1200; minimum 128 x 128; up to 5.
- Wide logo 4:1: 1200 x 300; minimum 512 x 128.
- Transparent logos may sit on white, so avoid a mostly white mark.

Video [S16]:
- Horizontal, vertical and square, each 10 seconds or more; up to
  15 videos; supply one of each orientation.
- With no video Google may auto-generate one. To reach Excellent Ad
  Strength and avoid generated video, upload all three [S16].

## Demand Gen

Text [S17]:
- Headlines: 40 characters; 1 to 5; at least one must be 30 or
  fewer so the ad can serve on Display.
- Descriptions: 90 characters; 1 to 5.
- Business name: 25 characters.

Images [S17]:
- Landscape 1200 x 628; minimum 600 x 314; 1 to 20.
- Square 1200 x 1200; minimum 300 x 300; 1 to 20.
- Portrait 4:5 960 x 1200; minimum 480 x 600; 1 to 20.
- Logo 1:1 1200 x 1200; minimum 144 x 144; 1 to 5.

Video: 10 to 60 seconds recommended, three per ratio [S17].

- Demand Gen spec check (2026-12-10): the 40-character headline, 90-
  character description, 3 recommended images per ratio and 3 videos per
  ratio still match Google's page [S823].

## Responsive display ads

- Headlines: 30 characters, 1 to 5; long headline 90, one;
  descriptions 90, 1 to 5; business name 25 [S18].
- Images 1 to 15: landscape 1200 x 628 (min 600 x 314); square 600 x
  600 (min 300 x 300) [S18].
- Logos: square 1200 x 1200 (min 128); wide 1200 x 300 (min 512 x
  128) [S18].
- Video: preferred 30 seconds, 1 to 5 [S18].

## YouTube video ad formats [S19]

- Video reach campaigns (the buying route for skippable in-stream,
  bumper and non-skippable): Efficient Reach takes horizontal 15 s,
  bumper 6 s, vertical 6 to 60 s for Shorts and square 6 to 60 s; Target
  Frequency takes horizontal only [S822].
- Video action campaigns have been upgraded to Demand Gen; the old spec
  lists (10 s or more, three ratios) are history, not a build route.
- Skippable in-stream: viewer can skip after 5 seconds; no maximum
  length, under 3 minutes recommended.
- Non-skippable in-stream: 60 seconds or shorter.
- Bumper: non-skippable, 5 to 6 seconds.
- Charges: skippable in-stream under CPV counts a view at 30
  seconds, or the full video if shorter, or an interaction.
- Non-skippable and bumper buy on Target CPM.

## When the standard move is wrong

- Pinning every headline "for brand control" collapses an RSA into a
  fixed ad; pin only mandatory text [S1].
- Skipping the vertical video in Performance Max invites generated
  video under your brand name [S16].
- Arabic headlines at exactly 30 characters often wrap; keep 10
  percent spare and check the preview [judgment].

## Advanced methods
1. **Asset coverage matrix.** For each PMax asset group list intent
   (price, quality, service, urgency, location) against the
   headlines; every intent needs two lines so rotation never leaves a
   gap [judgment].
2. **Ad Strength as a floor, not a goal.** Aim for Good; keep the
   mandatory legal text pinned and accept a lower strength for it.
3. **Image set by ratio.** Supply all of 1.91:1, 1:1 and 4:5 plus
   logos; a missing ratio is generated by cropping.
4. **Arabic preview rule.** Preview each Arabic headline at its limit
   on a phone; shorten any line that wraps awkwardly.

## Choosing
- Search intent, small catalogue: RSA with 15 headlines, pinned legal
  line. Not PMax before conversion tracking is clean.
- Retail with a product feed: PMax with feed and 4+ images per ratio.
- Awareness with video on YouTube, Discover and Gmail: Demand Gen.
  Not PMax when control of placement is needed.
- Banner-only display with logo assets: responsive display ads.

## Traps
- Counting width: a 30-character Arabic headline may not fit; test.
- Missing a headline of 15 characters or fewer in PMax.
- Reusing a Demand Gen 40-character headline in PMax, which allows 30.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S16] [S1]
[S14471] [S824] [S821] [S17] [S823] [S18] [S19] [S822].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
