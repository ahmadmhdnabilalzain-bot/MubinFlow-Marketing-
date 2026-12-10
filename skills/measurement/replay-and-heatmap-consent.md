# Heatmap and session-recording: consent patterns

Verified: 2026-12-10

Read when a client installs Microsoft Clarity, Hotjar or a similar
tool, or when a CRO test needs recordings. General consent rules are in
[consent and privacy](consent-and-privacy.md); the UAE law summary is
in the [compliance](../compliance/SKILL.md) pack.

## What these tools collect

A recording replays clicks, scrolls and page content for one visitor;
that is more intrusive than a counter. Treat it as personal data
processing and as a tool that can capture typed text or page
content [judgment].

## Patterns, in order of safety

1. **Consent first**: the tool loads only after the visitor accepts
   the analytics or experience category in the banner. Microsoft
   Clarity has a Consent Mode: with cookies set off by default it sets
   cookies only after valid consent; since 31 October 2025 it
   requires a consent signal for visits from the EEA, UK and
   Switzerland [S157]. Use the setting for every client site,
   including UAE-only ones [judgment].
2. **Mask by default**: mask all text inputs, payment and
   identity fields, and any page area that shows personal data
   (account pages, forms with Emirates ID, passport or health
   data). Check a recording after install; done when no typed
   character is readable [judgment].
3. **Exclude pages**: never record checkout payment, patient or
   client portals, login and HR pages [judgment].
4. **Limit**: a sample (a share of sessions), 30 to 90 days of
   storage, named users with access, no export to chat tools
   [judgment].
5. **Say so**: the privacy notice names the tool, purpose and
   retention; the cookie banner lists it.

## Before install, ask

- Which tool and region the data sits in; the vendor's data
  agreement; whether data leaves the UAE (see the transfer rules in
  the compliance pack).
- Who watches recordings and why: CRO findings, not staff or
  customer monitoring.
- Whether the client's cookie banner can gate the script; where it
  cannot, do not install.

## When it is wrong to use

- A site with medical, financial or children's data.
- No working banner: fix consent first.
- Low traffic: under about 1,000 sessions a month gives few useful
  recordings; use interviews or usability sessions instead
  [judgment].

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
