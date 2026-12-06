# Questions: platform-specs delivery and encoding

Answer from the pack alone. Each answer names its file.

### Q52. What is the widest a photo is kept on Instagram, and what happens to a
wider one?
- answer: Width 1080 px; a wider photo is sized down to 1080. Under 320 px wide
  it is enlarged to 320.
- file: skills/platform-specs/organic/ceilings-organic.md

### Q53. A piece goes to YouTube and LinkedIn as landscape video. What is the
master and why not 4K?
- answer: 1920 x 1080, 16:9, H.264, recorded frame rate, 8 Mbps at 30 fps, AAC
  stereo 48 kHz. 4K only if shot in 4K and viewers use TVs; both platforms are
  served by one master cut down, never upscaled.
- file: skills/platform-specs/delivery-ceilings.md

### Q54. A vertical short goes to Instagram, TikTok, YouTube Shorts and
Snapchat. State the master and each file.
- answer: Master 1080 x 1920, 9:16, H.264 MP4, recorded frame rate, 8 Mbps at 30
  fps, AAC-LC stereo 48 kHz, 60 seconds or less. Every destination takes the
  master unchanged; Snapchat's 720 x 1280 is a floor, not a reason for a second
  render.
- file: skills/platform-specs/delivery-ceilings.md

### Q55. What playback resolution does X deliver to a standard account versus
Premium?
- answer: 720p playback for non-subscribers, 1080p for Premium uploads; so a
  standard account master is 1280 x 720 or 720 x 1280.
- file: skills/platform-specs/organic/ceilings-organic.md

### Q56. A Reels ad is a destination of a piece that also goes to organic Reels.
Which size is the master?
- answer: The paid Reels recommended size is larger than the organic 1080 x
  1920, so the master is the paid size; organic files are cut down from it.
- file: skills/platform-specs/ads/ceilings-ads.md

### Q57. How should a generated image or clip be requested?
- answer: Choose the model's smallest output size and shortest length that meet
  the master; do not generate larger and scale down; generate one master and
  reframe in editing.
- file: skills/platform-specs/delivery-ceilings.md

### Q58. What does Facebook's export guidance say about video width, frame rate
and audio?
- answer: H.264 with AAC; width at most 4,000 px, divisible by 16; 30 fps or
  lower; stereo at 44.1 kHz; all Facebook video is shared as a Reel.
- file: skills/platform-specs/organic/ceilings-organic.md

### Q59. What does LinkedIn show about a carousel ad card's size?
- answer: 1080 x 1080 is recommended and the card is scaled to 312 x 312, so a
  larger file adds weight only.
- file: skills/platform-specs/ads/ceilings-ads.md

### Q60. Is the Instagram API's 25 Mbps video figure a target or a cap?
- answer: A cap (stated maximum). Export well under it; with no platform target,
  use the YouTube 1080p row (8 Mbps at 30 fps) as a stand-in.
- file: skills/platform-specs/encoding-settings.md

### Q61. What kind of figure is TikTok's 516 kbps ad bit rate, and is YouTube's
8 Mbps at 1080p a cap?
- answer: 516 kbps is a floor (stated minimum). YouTube's table is a recommended
  target; YouTube says no bit rate limit is required, so it is not a cap.
- file: skills/platform-specs/encoding-settings.md

### Q62. A platform publishes only a cap. What bit rate do you export at?
- answer: Use the platform's own target if one exists; otherwise the YouTube
  target for the same pixel count and frame rate as a stand-in (judgment),
  always under the cap, then test once against 1.5 times it.
- file: skills/platform-specs/encoding-settings.md

### Q63. YouTube advises a GOP of half the frame rate; Facebook Reels states 2
to 5 seconds. One master serves both. Which keyframe interval?
- answer: Closed GOP, 2 seconds (60 frames at 30 fps), because 2 seconds is the
  only stated range and YouTube re-encodes anyway. Make a separate half-frame-
  rate encode only for a YouTube-first long-form piece.
- file: skills/platform-specs/encoding-settings.md

### Q64. Which destinations state a closed-GOP requirement, and does X state an
interval?
- answer: Instagram API, Facebook Reels API and YouTube advise closed GOP; X
  says no open GOP and gives no interval.
- file: skills/platform-specs/encoding-settings.md

### Q65. A piece drawn in code goes to Instagram, Facebook and LinkedIn Ads.
What frame rate?
- answer: Render 30 fps: it meets Instagram's 30 minimum and Facebook's 30 or
  lower. Conform the LinkedIn ad file to 29.97 because LinkedIn ads ask for
  under 30. Not 25 or 24, which are below Instagram's minimum.
- file: skills/platform-specs/encoding-settings.md

### Q66. When is 25 fps the right rate for a piece drawn in code, and how firm
is the evidence?
- answer: When it goes to UAE television or broadcast-run screens: UAE TV was
  PAL, 50 fields (25 frames). That current UAE digital broadcast keeps 25 is
  judgment; confirm with the playout house. Render natively at 25 rather than
  convert from 30.
- file: skills/platform-specs/encoding-settings.md

### Q67. When is 60 fps justified for a piece drawn in code, and where is it
unwelcome?
- answer: Only for fast motion such as long scrolls or pans; it doubles frames
  and raises YouTube's target from 8 to 12 Mbps. LinkedIn ads ask for under 30
  and Facebook for 30 or lower.
- file: skills/platform-specs/encoding-settings.md
