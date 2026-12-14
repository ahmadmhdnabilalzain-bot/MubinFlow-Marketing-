# Storage budget and paid-partnership disclosure

Read to size drives and the offload for a shoot, and to plan how a
paid post or video carries its disclosure. Sources [S34200] to
[S34205] are in [sources](../sources.md), read 2026-12-14.

## Storage budget from data rates

Rules first:

1. The data rate comes from the maker's table for the exact format,
   codec and frame rate. ProRes rates per flavour and frame rate, 25p
   included, are in the `ffmpeg` pack, `encoding-prores-and-masters.md`,
   its ProRes table; never write one from memory.
2. GB per hour = Mbit/s x 3600 / 8000. Gigabytes are 1000 MB.
3. Rolling time, not clock time: a shoot day rolls a fraction of its
   hours. Take the fraction from the stripboard
   ([stripboard](../library/money-development/stripboard-and-call-sheet.md)).
4. Multiply by three copies (offload rule in
   [offload](../library/money-development/set-safety-and-offload.md))
   and add headroom for retakes. [judgment: 25%]
5. Card size: the camera's drive sizes are 1 TB and 2 TB Codex
   Compact Drives [S34200]; the drive also caps ARRIRAW fps
   ([camera specs](../frameworks/camera-specs-and-flicker.md)).

Worked case (arithmetic only: 100 Mbit/s is an example, not a camera
rate): 100 x 3600 / 8000 = 45 GB per rolling hour. Three rolling
hours: 135 GB. Three copies: 405 GB. Plus 25%: about 506 GB, so one
1 TB drive covers the day's camera copy and the other copies sit on
the offload disks. Done when the plan states rate, rolling hours,
copies, headroom and the drive count.

Check a delivered file: its reported bitrate against its flavour's
table row; a gap over the row means the wrong flavour or a re-encode.

## Disclosure on a paid partnership

The plan carries the disclosure as a deliverable row, not a caption
afterthought. The brand is a tagged partner on Instagram; on YouTube
and TikTok a setting adds a label.

1. **Instagram**: the paid partnership label is required by the
   platform's branded content policies for organic branded content in
   Feed, Stories, Broadcast Channels, Live, Reels and videos
   [S34204]. The brand needs a professional account and approves the
   first tag; until approved, the label shows without the brand's
   name; if the brand denies, the label is removed [S34204].
   Removing the brand later notifies it and ends its insights
   [S34204].
2. **YouTube**: select the paid promotion setting in video details;
   it adds a label at the start of the video [S34205]. The paid
   setting also opens age and country restrictions, set in YouTube
   Studio on a computer [S34205].
3. **TikTok**: turn on the content disclosure setting for any post
   that promotes a brand, product or service [S36601]. In the post
   screen: Content disclosure and ads, then Disclose commercial
   content, then choose Your brand or Branded content; Branded content
   adds a Brand partnership tag, authorised for 60 days by default
   [S36602]. Once saved, the post carries a Commercial content label,
   and "Paid partnership" when it promotes a third party [S36602].
   An undisclosed post may leave the For You feed; the poster has 24
   hours to answer a notice [S36601]. Projects run through TikTok One
   switch the setting on automatically [S36602].
4. Applicable law is the creator's and the partners' own: a platform
   label does not replace it [S34205]. UAE advertiser rules:
   the `compliance` pack, `advertiser-and-creator-permits.md`.
   No claim of regulator acceptance is made.

Worked case: a Reel with a brand partner. Rows: label on (Instagram),
brand account has accepted the request (check before posting). A
cut-down for YouTube Shorts adds the paid promotion setting.
Done when each row names its platform's disclosure.
