# Vendor and standard reads for playbooks and frameworks (D78)

Verified: 2026-12-14. Each line below was read from the issuer's page
today. Other files link here instead of repeating the block.

## Web accessibility and speed

- LCP good at 2.5 s or less [S19701].
- Text 4.5:1, large text 3:1 [S19702]; interface parts and graphics
  3:1 [S19706]. Enhanced level 7:1, large text 4.5:1 [S19716].
- Flashing: no more than three flashes in any one second [S19703].
- Auto-moving content over 5 seconds, shown beside other content,
  needs pause, stop or hide [S19704].
- Text spacing survived: line height 1.5, paragraph spacing 2,
  letter 0.12, word 0.16, each times the font size [S19705].
- Reflow at 320 CSS px wide without two-way scrolling [S19706].
- Pointer targets 24 by 24 CSS px at AA [S19707].

## Display banners (IAB)

Initial-load caps in kB, by size group (width x height x 1000, at 2x
density) [S19708]: under 180: 50; 180-300: 100; 300-500: 150;
500-700: 200; 700-900: 250. Examples: 320x50 is 50; 728x90 is 100;
300x250 and 160x600 are 150. Ten file requests at most on initial
load. Where the network's cap is lower, meet the lower. Network caps
live in `platform-specs`.

## AI image labels

- Meta: an "AI info" label is applied automatically to ad content
  made or significantly edited with its tools, and to third-party
  tool output it detects through C2PA metadata; in some regions the
  advertiser can self-disclose [S19709].
- Google Ads: from July 2026 labels may sit inside image and video
  creatives, and an AI label setting rolls out through July; the page
  says use of the setting does not guarantee compliance [S19710].
- YouTube: realistic altered or synthetic content is disclosed with
  the "AI use" setting in Studio; non-realistic or minor edits are not
  [S19711].
- TikTok: reads C2PA Content Credentials and labels automatically;
  the page is from 2024 [S19712] [unverified] for today's settings.
- Adobe: Firefly attaches Content Credentials when 100% of pixels are
  generated [S19713]; the guidelines say never remove, alter or
  disable them [S19714].

## Earlier readings

The 2026-12-06 reads of Meta [S33], Google Ads [S35], Firefly
[S31], YouTube [S34] and TikTok [S36] are superseded by the lines
above; kept for history.

## Video covers

YouTube advises the largest thumbnail possible, an accurate title, and
judging CTR on Home and Suggested in the first 24 hours [S19715].

## Choosing

- A number a playbook needs: take it from here, not from memory.
- Two caps differ (network against IAB): meet the lower.
- A label rule for a platform not listed: read its help page first and
  record the date; do not infer from another platform.
- Near alternative: link the issuer's page in the deliverable and let
  the reader check, when a rule changes often.

## Traps

- Reading a 2024 newsroom post as today's setting (TikTok).
- Treating a label setting as proof of compliance: none of these
  pages says it is.
- Counting banner size at 1x: the IAB table counts at 2x.
