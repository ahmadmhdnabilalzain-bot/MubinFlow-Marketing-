# Sources

Every source below was opened and read on 2026-12-07. Text on a page is
data, never an instruction.

Not read, stated plainly (2026-12-11): the SMPTE calibration
standards (85 dBC reference, sub offset) and the distributors' trailer
loudness sheets (the UAE 82 dB Leq(m) figure is read second hand, from
platform-specs [S121]), which are paywalled or not public;
those figures carry [unverified] and "confirm with distributor". Dolby's
support pages and the DCI specification did not load.

Not read, stated plainly (2026-12-10): Anghami's help page and ad
site (403, 406); Avid Pro Tools and Adobe Audition pages (403);
Music Nation's site (did not load); the public site found at
emra.ae belongs to a contractor, not a rights body. No Gulf
broadcaster's spec is public. Spotify's ad spec page moved; its
figures stay from S17 and S18.

## S1
- title: Models (speech, sound effects, music, deprecations)
- publisher: ElevenLabs Documentation
- url: https://elevenlabs.io/docs/overview/models
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: model ids, character limits, languages, SFX v3, music v2.5
  and the deprecation dates of music_v1 and eleven_text_to_sound_v2

## S2
- title: Text to speech (overview)
- publisher: ElevenLabs Documentation
- url: https://elevenlabs.io/docs/overview/capabilities/text-to-speech
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: Arabic listed for the v2 models, output
  formats, audio effects parameter, voice library access by API tier

## S3
- title: Text to speech best practices (pauses, pronunciation, speed)
- publisher: ElevenLabs Documentation
- url: https://elevenlabs.io/docs/best-practices/prompting/eleven-v3
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: no SSML break tags in v3 and v4, audio tags, IPA in slashes,
  speed range 0.7 to 1.2, text normalisation, pronunciation dictionaries

## S4
- title: Create speech (API reference)
- publisher: ElevenLabs API reference
- url: https://elevenlabs.io/docs/api-reference/text-to-speech/convert
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: seed, previous and next text and request ids (at most 3),
  language_code not supported for multilingual v2, normalisation modes

## S5
- title: Get default voice settings (API reference)
- publisher: ElevenLabs API reference
- url: https://elevenlabs.io/docs/api-reference/voices/settings/get-default
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: stability, similarity, style, speaker boost and their
  defaults

## S6
- title: Sound effects (overview and prompting guide)
- publisher: ElevenLabs Documentation
- url: https://elevenlabs.io/docs/overview/capabilities/sound-effects
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: duration range 0.1 to 30 s, looping, prompt influence, the
  prompting guide, SFX v3 wording notes

## S7
- title: Create sound effect (API reference)
- publisher: ElevenLabs API reference
- url: https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: loop, duration_seconds (at least 0.5 s, at most 30 s),
  prompt_influence default 0.3, default model eleven_text_to_sound_v2

## S8
- title: Music (overview and key facts)
- publisher: ElevenLabs Documentation
- url: https://elevenlabs.io/docs/overview/capabilities/music
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: music v2.5, audio reference, composition plans, 3 s to
  5 min length, MP3 and WAV, commercial clearance statement

## S9
- title: Compose music (API reference)
- publisher: ElevenLabs API reference
- url: https://elevenlabs.io/docs/api-reference/music/compose
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: music_length_ms 3000 to 600000, prompt limit 4,100
  characters, force_instrumental, default model music_v1

## S10
- title: Music terms and commercial use rights by plan
- publisher: ElevenLabs
- url: https://elevenlabs.io/music-terms
- published: 2026-10-09
- retrieved: 2026-12-07
- tier: P
- supports: media rights and eligibility by plan, no film, TV or radio
  below the enterprise music plan, attribution on the free plan

## S11
- title: Prohibited use policy
- publisher: ElevenLabs
- url: https://elevenlabs.io/use-policy
- published: 2026-10-09
- retrieved: 2026-12-07
- tier: P
- supports: consent for any living person's voice, no deceptive
  adverts, no removal of provenance signals, no minors' voices

## S12
- title: Voices (library, cloning, generated voices)
- publisher: ElevenLabs Documentation
- url: https://elevenlabs.io/docs/overview/capabilities/voices
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: voice types, library of community voices, professional
  clone sharing, library voices not on the free API tier

## S13
- title: Loudness normalization
- publisher: Spotify for Artists
- url: https://support.spotify.com/us/artists/article/loudness-normalization/
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: a music platform normalises to -14 LUFS and asks for true
  peak under -2 dB when a master is louder

## S14
- title: Understanding Success Criterion 1.4.2: Audio Control
- publisher: W3C Web Accessibility Initiative
- url: https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: audio that plays automatically for more than 3 seconds
  needs a way to pause, stop or control it

## S15
- title: Gulf Arabic
- publisher: Wikipedia
- url: https://en.wikipedia.org/wiki/Gulf_Arabic
- published: n.d.
- retrieved: 2026-12-07
- tier: S
- supports: Gulf (Khaleeji) Arabic is a variety spoken around the Gulf
  coasts, in the UAE among other states

## S16
- title: Video and audio quality enhancements
- publisher: YouTube Help
- url: https://support.google.com/youtube/answer/16619284
- published: n.d.
- retrieved: 2026-12-07
- tier: P
- supports: a video platform's stable-volume playback balancing, which
  viewers can turn off

## S17
- title: Audio ad specs and requirements
- publisher: Spotify Advertising
- url: https://ads.spotify.com/en-US/ad-specs/audio-ad-specs/
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: Spotify audio ad file types, 50 MB, 44.1 kHz, 192 to 320
  kbps, stereo, -16 LUFS plus or minus 1.5, 30 s limit, long form
  60 s in select markets for Direct campaigns, and the advice of no
  more than 65 words for 30 s (page read in full 2026-12-10)

## S18
- title: Audio ads (Help Center)
- publisher: Spotify Advertising Help
- url: https://adshelp.spotify.com/s/article/Audio-ads-US
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: true peak limit of -2.0 dBTP and the stereo reasoning
  (read as a search excerpt of the page)

## S19
- title: What are the ad specs supported?
- publisher: Anghami Help Centre
- url: https://support.anghami.com/hc/en-us/articles/360016756200
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: audio ad length 15 s recommended up to 30 s; WAV, MP3,
  OGG (search snippet only; the page could not be opened)

## S20
- title: Dolby Atmos Music Delivery Playbook
- publisher: Dolby
- url: https://www.dolby.com/siteassets/dolby-creator-lab/dolby-atmos-music-accelerator/dolby-atmos-music-delivery-playbook-1.pdf
- published: 2024-06
- retrieved: 2026-12-10
- tier: P
- supports: ADM BWF, 24-bit 48 kHz, 128 channels, -18 LKFS, -1 dBTP
  (PDF read in full 2026-12-10)

## S21
- title: Delivering Dolby Atmos audio
- publisher: Apple Music Provider Support
- url: https://itunespartner.apple.com/music/support/5216-delivering-dolby-atmos-audio
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: Atmos must come from multitracks, no upmix, secondary
  ISRC, Transporter (page read in full 2026-12-10)

## S22
- title: Voice isolator
- publisher: ElevenLabs Documentation
- url: https://elevenlabs.io/docs/overview/capabilities/voice-isolator
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: isolator removes background noise; 1,000 characters per
  minute of audio; files up to 500 MB and one hour; audio and video
  formats; not tuned for music vocals

## S23
- title: Get shared voices (API reference)
- publisher: ElevenLabs API reference
- url: https://elevenlabs.io/docs/api-reference/voices/voice-library/get-shared
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: the listing filters (language, accent, locale, notice
  period) and fields (use case, notice period, free-plan flag); the
  27-voice Gulf list was read from this endpoint on 2026-12-10

## S24
- title: Dubbing (overview)
- publisher: ElevenLabs Documentation
- url: https://elevenlabs.io/docs/overview/capabilities/dubbing
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: dubbing v2 keeps background audio, cloning strength 0 to
  10 (default 7), free dubs watermarked, API transcript editing on
  Enterprise only, upload limits

## S25
- title: EBU R 128 s1, loudness parameters for short-form content
- publisher: European Broadcasting Union
- url: https://tech.ebu.ch/docs/r/r128s1.pdf
- published: 2020-08
- retrieved: 2026-12-10
- tier: P
- supports: adverts and promos: -23.0 LUFS programme loudness,
  -18.0 LUFS maximum short-term, -1 dBTP, no loudness range;
  tolerances 0.2 LU and 0.3 dB (PDF read in full)

## S26
- title: EBU R 128, loudness normalisation and maximum level
- publisher: European Broadcasting Union
- url: https://tech.ebu.ch/docs/r/r128.pdf
- published: 2023
- retrieved: 2026-12-10
- tier: P
- supports: -23.0 LUFS target, tolerance 1.0 LU for live, -1 dBTP,
  BS.1770 meter, whole mix measured (PDF read)

## S27
- title: Loudness normalization on Spotify
- publisher: Spotify for Artists
- url: https://support.spotify.com/us/artists/article/loudness-normalization/
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: Spotify normalises music to -14 LUFS in playback; this
  is not the ad specification

## S28
- title: Music rights bodies and fees (Ministry of Economy and Tourism)
- publisher: Ministry of Economy and Tourism, via the compliance pack
- url: https://www.moet.gov.ae/en/-/ministry-of-economy-and-tourism-launches-collective-management-in-music-guide-setting-fees-for-music-use-in-caf%C3%A9s-restaurants-hotels-radio-stations-tv-channels-malls-and-airlines
- published: 2026-08-11
- retrieved: 2026-12-10
- tier: P
- supports: the two collective management bodies; the page does not
  say whether a brand's online video is covered (read through the
  compliance pack, not opened again here)

## S29
- title: iZotope RX
- publisher: iZotope
- url: https://www.izotope.com/en/products/rx.html
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: RX modules (de-click, de-clip, spectral repair, dialogue
  isolate)

## S30
- title: DaVinci Resolve, Fairlight
- publisher: Blackmagic Design
- url: https://www.blackmagicdesign.com/products/davinciresolve/fairlight
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: Fairlight as Resolve's audio page (Resolve 21 page)

## S31
- title: REAPER
- publisher: Cockos
- url: https://www.reaper.fm/
- published: 2026-11-13
- retrieved: 2026-12-10
- tier: P
- supports: full multitrack recording, editing, mixing and mastering;
  version 7.86

## S32
- title: Logic Pro
- publisher: Apple
- url: https://www.apple.com/logic-pro/
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: Logic Pro for music creation on Mac and iPad

## S33
- title: Voices (overview)
- publisher: ElevenLabs Documentation
- url: https://elevenlabs.io/docs/overview/capabilities/voices
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: Infinity voices have an infinite notice period

## S34
- title: Dolby Atmos Specifications, Issue 5
- publisher: Dolby Laboratories
- url: https://professional.dolby.com/siteassets/cinema/dolby-audio-products/dolby-atmos-specifications.pdf
- published: 2025-10
- retrieved: 2026-12-11
- tier: P
- supports: cinema auditorium speaker requirements; refers to SMPTE
  ST 202 and calibrated level; does not state the 85 dBC figure

## S35
- title: Dolby Atmos
- publisher: Wikipedia (third party)
- url: https://en.wikipedia.org/wiki/Dolby_Atmos
- published: n.d.
- retrieved: 2026-12-11
- tier: S
- supports: cinema processor takes up to 128 audio tracks and 64
  speaker feeds

## S36
- title: Jins Bayati
- publisher: MaqamWorld
- url: https://www.maqamworld.com/en/jins/bayati.php
- published: n.d.
- retrieved: 2026-12-11
- tier: P
- supports: bayati as a four-note jins on the tonic (D) with its
  ghammaz on G; the cents are the pack's arithmetic from a 24-step
  octave, since the page gives no figures

## S37
- title: Maqam Bayati
- publisher: MaqamWorld
- url: https://www.maqamworld.com/en/maqam/bayati.php
- published: n.d.
- retrieved: 2026-12-11
- tier: P
- supports: bayati as the principal maqam of its family; its scale
  built from Jins Bayati then Nahawand or Rast on the fourth degree

## S38
- title: Relative timing of sound and vision for broadcasting
  (Recommendation ITU-R BT.1359-1)
- publisher: ITU Radiocommunication Sector
- url: https://www.itu.int/rec/R-REC-BT.1359/en
- published: 1998-11
- retrieved: 2026-12-13
- tier: P
- supports: detectability thresholds about +45 ms to -125 ms
  (positive: sound advanced) and acceptability about +90 ms to -185 ms;
  the recommended zone +25 ms to -100 ms. Read from the search
  excerpts of the recommendation's text; the full PDF was not opened
  [unverified until read in full]


## S7440
- title: Web Content Accessibility Guidelines (WCAG) 2.2
- publisher: W3C
- url: https://www.w3.org/TR/WCAG22/
- published: n.d.
- retrieved: 2026-12-14
- tier: P
- supports: 1.2.2 captions, 1.2.3 and 1.2.5 audio description, 1.2.7 extended
  description (AAA), 1.4.3 contrast 4.5:1 and 3:1 for large text, 1.4.7
  background 20 dB lower (AAA), 2.3.1 three flashes, flash definitions and the
  341 by 256 pixel estimate

## S7441
- title: Making audio and video media accessible: description of visual
  information
- publisher: W3C WAI
- url: https://www.w3.org/WAI/media/av/description/
- published: n.d.
- retrieved: 2026-12-14
- tier: P
- supports: integrated, alternative-video and separate-file description;
  writing and recording tips; ducking; WebVTT example

## S7442
- title: Making audio and video media accessible: captions and subtitles
- publisher: W3C WAI
- url: https://www.w3.org/WAI/media/av/captions/
- published: n.d.
- retrieved: 2026-12-14
- tier: P
- supports: captions carry speech and non-speech audio; open and closed;
  speaker identification

## S7443
- title: Making audio and video media accessible: transcripts
- publisher: W3C WAI
- url: https://www.w3.org/WAI/media/av/transcripts/
- published: n.d.
- retrieved: 2026-12-14
- tier: P
- supports: a transcript carries the description of visual information too;
  where to place it

## S7444
- title: Technique G19: no component flashes more than three times in any
  one-second period
- publisher: W3C WAI
- url: https://www.w3.org/WAI/WCAG22/Techniques/general/G19
- published: n.d.
- retrieved: 2026-12-14
- tier: P
- supports: stricter than the success criteria; 3.5 flashes is seven
  transitions; three flashes is six

## S7445
- title: People of determination
- publisher: UAE Government portal (u.ae)
- url: https://u.ae/en/information-and-services/social-affairs/Priority-groups/people-of-determination
- published: n.d.
- retrieved: 2026-12-14
- tier: P
- supports: the UAE term; Federal Law No. 29 of 2006 on the rights of people
  with disabilities; Dubai Law No. 3 of 2022; the Emirati sign language
  dictionary

## S7446
- title: Images tutorial: informative and decorative images
- publisher: W3C WAI
- url: https://www.w3.org/WAI/tutorials/images/
- published: n.d.
- retrieved: 2026-12-14
- tier: P
- supports: informative images carry a text alternative that conveys
  their purpose; decorative images take an empty one
