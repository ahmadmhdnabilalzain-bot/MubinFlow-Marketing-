# Live streaming: settings and encoders

Verified: 2026-12-14

The [live and event playbook](../../playbooks/live-and-event-coverage.md)
plans who does what. This file holds the technical settings.

**Advice only: not a service we sell.** Live streaming and event
coverage are the client's.

## When to use, and when not

Use before any live that is more than one phone in one hand: a launch,
an event, a panel. Do not use it for a casual phone live; the app sets
itself. The agent cannot go live; it writes the settings sheet and the
test plan and a person runs them.

## YouTube encoder settings (read today)

YouTube detects resolution and frame rate from the stream by default;
a custom stream key can switch to manual settings. It transcodes to
many outputs for viewers. [S10500] Bitrate ranges by ingestion, H.264
minimum and recommended, in Mbps: 1080p at 30 fps 5 and 14; 1080p at 60
fps 6 and 17; 720p at 60 fps 3 and 8; 1440p at 30 fps 7 and 21. With
AV1 or H.265: 1080p at 30 fps 4 and 10. [S10500] At 4K the low-latency
option is not available and the stream runs at normal latency. [S10500]

Rule: run a speed test and keep the upload bitrate at no more than the
YouTube minimum to recommended range, and well under the measured
upload. Test with the same audio and movement as the show. [S10500]
The headroom ratio (stream bitrate over measured upload) is a
[judgment]: start at 0.5 and lower it on a shared venue network.

## Other platforms

**Instagram (read 14 Dec 2026).** Only a public account with 1,000
followers or more can start Live. Live Producer on the web gives a
URL and a stream key for custom RTMP; the key refreshes every time
Live Producer is used, so never store one. Choose Practice (nobody
sees it) before Public. End the live in Live Producer first: if the
encoder stops first, viewers see the last frame. A saved replay keeps
the video only, not comments or likes. An account with removed
content, or a new one, may be blocked from Live. The help page gives
no bitrate, resolution or length cap: write "not read". [S19407]

**Facebook (read 14 Dec 2026).** Live from a computer with streaming
software needs an account at least 60 days old and a Page or
professional-mode profile with at least 100 followers, plus task
access to create content on a Page. Pick Streaming software in Live
Producer; the stream key works for the current stream only, and once
the encoder starts there are up to 5 hours to press Go live. A Page
live is Public and cannot be changed; a minimum age and locations can
be set. Technical sheet: keyframe every 2 s (4 s at most); RTMPS;
H.264 Level 4.1 to 1080p at 30 fps, 4.2 for 1080p at 60 fps; CBR;
16:9; progressive; AAC-LC stereo at 44.1 or 48 kHz, 128 to 256 kbps;
at most 15 Mbps; at most 8 hours. The bitrate table on that page
returned headings without figures: write "not read" for per-resolution
bitrates. A developer page that said 4 hours returned 404 and is not
used. [S20302] [S20303]

**LinkedIn (read 14 Dec 2026).** There is no application: a profile
or Page with more than 150 followers or connections, good standing,
an account at least 30 days old and a base outside mainland China
gets LinkedIn Live in the event format list after a review (create an
event, or start one in a partner tool). It cannot stream from
LinkedIn itself: use a partner tool, or custom RTMP ingest from any
encoder. From 22 June 2026 every live must be scheduled first, even
minutes before; the stream is public and recorded. [S20304] [S20305]

**TikTok (read 14 Dec 2026).** On a PC, LIVE Studio needs LIVE access
checked in the app's top right; the page lists account age, recent
live time, followers and no recent suspension, and says the numbers
vary by country and change without notice, so none is held here. A
streamer from another platform applies by form and waits days.
[S20306] The mobile help page (18 or over; 1,000 followers) did not
load; those two figures stay [unverified]. Length and encoder limits
are "not read".

X lives need an approved tool: confirm with the account before
promising them. [judgment] [unverified]

## Settings sheet

Platform; account and the person with the key; resolution and fps;
bitrate; encoder and version; audio (one lavalier or a mixer feed,
level checked); backup (second phone on mobile data, a second network);
latency choice; comment rules; moderator; start and end time in UAE
time; a stop word. See the
[response matrix](../../frameworks/response-matrix.md) for moderation.

## Rules: rule, start, depart, trap

1. **Rehearse on the venue network.** Trap: a test at the office, a
   show on a hotel network.
2. **Wired beats wireless.** Start: cable to the encoder. Depart: a
   walking show on a phone. Trap: relying on venue wifi shared by
   guests.
3. **Audio first.** A stream with clean audio and a soft picture holds
   viewers longer than the reverse. [judgment]
4. **Name the end.** Set an end card and a replay plan; the replay is a
   post in its own right.

## Choosing

- **Phone and app** fits a talk of 20 minutes or less with one host,
  on an Instagram account of 1,000 followers or more [S19407]; it
  does not fit a multi-camera show.
- **Encoder (free software or a hardware box) with a stream key** fits
  a panel, a launch or a two-camera event; it needs a trained operator
  and a rehearsal. Software is free; a hardware switcher is spend the
  managing-director agent approves under the owner's standing rules.
- **Recorded and posted as a reel** fits a message a 30-second cut
  carries; it does not fit a Q and A.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Settings sheet complete; rehearsal done on the venue network; backup
named; moderator and stop word named; replay plan dated.
