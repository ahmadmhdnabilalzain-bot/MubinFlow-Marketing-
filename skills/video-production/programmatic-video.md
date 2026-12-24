# Programmatic video

Read when building videos from code, templates or data, or when the
agent must produce and ship video without a person editing.

Verified: 2026-12-06

## What can be automated end to end

The agent can, with no person editing: take a script and a folder of
cleared assets, transcribe or generate speech, assemble clips, add
captions, brand elements and music from a cleared library, render
several aspect ratios and languages, and upload the files. The client
still releases anything public, paid or sent to real people (release
level, LEDGER 4a; see [SKILL.md](SKILL.md)).

## Tooling options

- **Code-based rendering** (background only: Remotion is not used in our
  product). Remotion makes video from React
  components, has captions features (import SRT or VTT, transcribe,
  display, style and export) [S16]. It has a licence page covering
  commercial use, free-licence eligibility and company pricing
  [S17]; check the licence before a paid client project.
- **FFmpeg.** Open-source command-line tool for cutting, joining,
  scaling, mixing and burning in subtitles; licensed under LGPL 2.1 or
  later, with optional parts under GPL that make the whole build GPL
  if used [S18]. Check the build's licence before shipping it inside
  a product.
- **Template editors** (Canva and similar): brand templates with
  fields; good for short social formats; check export limits.
- **Video APIs and render services**: render templates through an
  API; compare price per render, languages, fonts (Arabic support),
  output formats and watermark terms.
- **AI generators**: see [ai-video.md](ai-video.md).

## Pipeline

1. **Inputs**: script, language, brand file (logo, colours, fonts
   with Arabic), cleared assets, data fields (product names, prices,
   dates).
2. **Template**: a layout with named slots: headline, price, image,
   caption track, logo. Done when every slot has a length limit and an
   overflow rule.
3. **Render**: one job per aspect ratio and language, each file named
   with the creative file pattern in `naming-conventions.md` of
   [measurement](../measurement/SKILL.md); fixed frame
   rate; deterministic output. Done when the same inputs give the
   same file.
4. **Check**: automated checks plus the list in
   [quality-checklist.md](quality-checklist.md): duration, audio
   loudness, caption overflow, blank frames, Arabic shaping,
   file size. Done when every automated check passes and a frame
   grab per language is read by `viewer-frames` and `arabic-check`.
5. **Publish**: via API (below) into drafts or a schedule; the client
   releases (release level, LEDGER 4a).

## Publishing by API

- Instagram: the Graph API publishes images, videos and Reels to
  professional accounts through a media container; the video must be
  on a public server; plan 50 posts per 24 hours (Meta's page gives both
  100 and 50, see social-media-manager playbooks/platform-instagram.md)
  and containers expire after 24 hours [S8]. Reels can be trial
  Reels shown to non-followers, and the call can set a paid
  partnership label and the AI flag [S8].
- TikTok: the Content Posting API; content from an unaudited client
  is restricted to private viewing until the client passes TikTok's
  audit [S15]. Plan for an audit before promising automatic public
  posting.
- Treat access tokens as secrets; keep them out of the repository.

## Decision rules

- Automate when the same layout repeats at least ten times (offers,
  listings, prices, event dates); build once, render many.
  [judgment]
- Do not automate hooks: write each by hand. [judgment]
- Put dynamic text through a length check; Arabic and English differ
  in length by about 20 to 30 per cent, so test both. [judgment]
- Store the template, data and render log with each output.

## Worked example (fictional: Rimal Roastery)

Weekly "new roast" 15-second video: data file with roast name, notes,
price in AED, a cleared photo; two languages; two ratios; four renders
per week from one template. Checks: price format, no text overflow,
audio at target loudness, captions in both. The batch is signed off on Monday,
then released by the client (LEDGER 4a) or covered by a released
content calendar.

## Failure modes

- Missing fonts in the render environment: Arabic shows as boxes;
  bundle fonts with the project.
- Non-deterministic renders: lock versions and fonts.
- Auto-post bug sends the wrong language to the wrong account:
  schedule as drafts and review.
- Tool licence ignored for a commercial client.

## Choosing

Deepened 2026-12-14.

- A layout repeated ten times or more with new data: build the
  template once and render many; not a hand edit each time.
- Hooks: written by hand; not generated from data.
- Arabic and English in one template: test both for length (about
  20 to 30 per cent apart); not one fixed text box.
- Near alternative: a template in an editing app for a few versions
  a month; code only when volume pays for the build.
