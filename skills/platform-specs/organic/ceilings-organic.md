# Organic delivery ceilings

Verified: 2026-12-14

What each organic placement shows, not what it accepts. Accepted
limits are in the platform file linked at each heading. Use with the
rule in [delivery ceilings](../delivery-ceilings.md).

Tags: `[S#]` the platform's own page; `[judgment]` seen in practice,
with a test; `[unverified]` not confirmed on a page opened for this
file. A line that says "cap" is an upload limit, not a ceiling.

## Re-read 2026-12-14 [S14489]
The accepted-limit pages behind this file were read again (Instagram,
Facebook, TikTok, LinkedIn, Pinterest, Threads, Google Business
Profile, WhatsApp); every delivered-size line that has no platform page
stays [unverified] because no page changed it. The X delivered-size
lines rest on a help page that did not load today; X's developer
documentation now gives 20 minutes and 512 MB for default accounts
[S14405].

## Instagram ([accepts](instagram.md))
- GOP (keyframe interval) for video: closed GOP, no interval stated
  [S38]; deliver 2 seconds closed [judgment].
Feed image
- Pixels: width 1080. A wider photo is sized down to 1080; one
  between 320 and 1080 wide stays as it is; under 320 is enlarged to
  320 [S74].
- Ratio kept at original resolution: 1.91:1 to 3:4 on the page read;
  an older copy of the page gave 4:5 as the tall limit. 4:5 sits
  inside both, so 1080 x 1350 is safe [S74].
- File: JPEG, sRGB, as in the Feed image block [S38]. Weight that
  avoids a second pass: not published [unverified]. Test: upload the
  same image at 300 KB and 3 MB and compare on a phone.
Reels and Stories video
- Pixels: no page gives a delivered size. The creators page says
  playback is prioritised up to 2K at 60 fps for video exported
  from Instagram's Edits app [S83]. For a Reel not made there, the
  master is 1080 x 1920 [judgment]. Test: upload 1080 x 1920 and
  1440 x 2560 of one clip, view both on a phone, keep the smaller if
  no difference shows.
- Frame rate: app minimum 30; API up to 60 (see the Reels block).
  Master at the recorded rate [judgment].
- Bit rate, codec, audio: the API figures in the Reels block are
  caps [S38]. A recommended upload bit rate is not published
  [unverified].
- Loudness normalisation: not stated [unverified].
Carousel: each image follows Feed image above [S74][S38].

## Facebook ([accepts](facebook.md))
- GOP for video: closed GOP of 2 to 5 seconds [S30014]; deliver 2
  seconds (60 frames at 30 fps).
- Photo pixels: no delivered size on a page read [unverified].
  Use the Instagram master (1080 wide); test on the live feed
  [judgment].
- Photo weight: upload under 15 MB; a PNG over 1 MB can look
  pixelated, so send JPEG for photos [S80].
- All video is shared as a Reel [S79][S80]. Export: H.264 with AAC,
  MP4 or MOV; width at most 4,000 px, dimensions divisible by 16;
  30 fps or lower; stereo audio at 44.1 kHz; no edit lists [S79].
- The Reels API shows 24 to 60 fps and 48 kHz audio [S41]. Where the
  two differ, use the help page: 30 fps, and resample sound at
  export [S79].
- A master of 1080 x 1920 sits inside the 4,000 px limit and meets
  the Reels API recommendation [S41][S79].
- Cover and profile images: sizes are in the accepts file [S40].

## TikTok ([accepts](tiktok.md))
- GOP for video: none published on the pages read [unverified];
  deliver 2 seconds closed [judgment].
- Pixels: up to 1080p HD where the Upload HD option is on; the page
  is from 2021 and says select countries [S78]. Master 1080 x 1920.
  The API accepts up to 4,096 px on a side, which is a cap [S39].
- Frame rate: 23 to 60 on the API [S39]; a delivered figure is not
  published [unverified]. Master at the recorded rate.
- Bit rate and audio: not published for organic video [unverified].
- Re-encoding and loudness statements: none found [unverified].
- Photo mode: 1080p at most, 20 MB per image [S39].

## YouTube ([accepts](youtube.md))
- GOP for video: closed GOP of half the frame rate, 15 frames at 30
  fps [S30005].
- Playback resolutions for 16:9 run from 240p to 4320p; support for
  playback between 4K and 8K was being removed [S75].
- Upload converts to the highest resolution YouTube makes for
  playback [S77]. Shorts upload at 1080p at most [S45].
- Vertical, square and wide files are all shown without cropping;
  the player adapts, and padding added by you interferes [S75][S77].
- Frame rate: keep the recorded rate; do not convert [S44].
- Bit rate by size and frame rate: the encoding table [S44]. Audio:
  mono 128, stereo 384, 5.1 512 kbps; 48 kHz recommended [S44].
- Codec and container: MP4, H.264 High profile, AAC-LC [S44].
- Processing: YouTube may add super resolution to low-resolution
  uploads and a stable-volume option on playback; both can be
  switched off for a channel [S76]. Stable volume is on by default
  and is a viewer setting [S84].
- Loudness target in LUFS: not on a page read [unverified].
- Colour: BT.709 for SDR; full range is converted to limited [S44].

## LinkedIn ([accepts](linkedin.md))
- GOP for video: none published for uploads [unverified]; deliver 2
  seconds closed [judgment]. The 2 second key frame is for Live.
- Image: 1080 px wide recommended [S22]; delivered size not
  published [unverified]. Master 1080 [judgment].
- Video (profile and Page): 256 x 144 up to 4096 x 2304; 10 to 60
  fps; bit rate 192 kbps to 30 Mbps; ratio 1:2.4 to 2.4:1; up to 15
  minutes from a profile [S82][S21]. A delivered size is not
  published [unverified]; master 1920 x 1080 or 1080 x 1920
  [judgment].
- Safe zone: keep text off all four edges of the video [S82].
- Document post: page size not published [unverified]; 4:5 or 1:1
  pages read well on a phone [judgment]. Keep under the weight cap
  in the accepts file [S24].

## X ([accepts](x.md))
- GOP for video: no open GOP; no interval given [S16601]; deliver 2
  seconds closed [judgment].
- Video: up to 1080p playback for Premium uploads; 720p playback for
  others [S81]. Master 1280 x 720 or 720 x 1280 for standard
  accounts; 1920 x 1080 only when posting from a Premium account.
- Recommended: H.264 High profile, 30 or 60 fps, at least 5 Mbps,
  AAC-LC at 128 kbps or more, mono or stereo [S81].
- X says every upload is processed for optimisation and may have its
  resolution and bit rate changed on playback [S81][S30].
- Help-page caps: 1920 x 1200, 40 fps, 25 Mbps [S29], not readable
  today (bot check). The API page, read 2026-12-14, gives 32 x 32 to
  1280 x 1024, 60 fps and 1:3 to 3:1 [S16601]. Use the lower figures.
- Photo: no delivered size on a page read [unverified]; a single
  photo from 2:1 to 3:4 shows in full (see the accepts file) [S28].

## Snapchat ([accepts](snapchat.md))
- GOP for video: none published on the pages read [unverified];
  deliver 2 seconds closed [judgment].
- Delivered size: not published [unverified]. The web upload minimum
  is 540 x 960 [S53]. Master 1080 x 1920 [judgment].
- Re-encoding, bit rate, audio: not published [unverified]. Test:
  upload 1080 x 1920 and read the result in the app.

## Pinterest and Threads ([accepts](pinterest-threads.md))
- GOP for video: none published on the pages read [unverified];
  deliver 2 seconds closed [judgment].
- Image Pin: 1000 x 1500, 2:3 recommended [S33][S34].
- Video Pin: full-bleed 9:16 at 1080 x 1920 [S33]. A delivered size
  below that is not published [unverified].
- Threads: image and video follow the API caps in the accepts file;
  a delivered size is not published [unverified]. Master from the
  Instagram master [judgment].

## WhatsApp ([accepts](whatsapp.md))
- Pixels: no edge over 4,096 px; the weight caps decide the output
  [S47]; pixels above what a phone shows add weight only [judgment].
- Image under 5 MB and video under 16 MB: size the master to the
  weight, not the pixels. A delivered size is not published
  [unverified].
- Status and Channels: no figures [unverified].

## Google Business Profile ([accepts](google-business-profile.md))
- Photo: 720 x 720 is the recommended size; 250 x 250 minimum [S3].
  Do not send more than the recommended size [judgment].
- Video: 720p or higher, up to 30 seconds and 75 MB [S3]. Master at
  720p when the piece is for this profile only [judgment].

## Choosing
- Producing for all organic channels: master 1080 x 1920 at 30 fps; add
  a 1080 x 1350 cut for feed and a 1:1 cover.
- Document post for LinkedIn: 1080 x 1350 pages, under 100 MB.
- Image for WhatsApp: size to the 5 MB cap, not the pixel count.
- X from a non-Premium account: 1280 x 720 or 720 x 1280.

## Traps
- Treating a cap as a ceiling.
- Re-using a Premium-only X size.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14489]
[S14405] [S74] [S38] [S83] [S80] [S41] [S40] [S78] [S39] [S75] [S77] [S45]
[S44] [S76] [S84] [S22] [S82] [S21] [S24] [S81] [S53] [S33] [S34] [S47] [S3].
Not readable today (bot check, script-only page or empty): [S79] [S30] [S29]
[S28]. Lines resting only on them keep the earlier dated reading and are
[unverified] until a person opens the page.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
