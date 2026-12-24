# Heatmap and session-recording: consent patterns

Verified: 2026-12-10; Clarity settings re-read 2026-12-14 [S14300]
[S14301].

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
   cookies only after valid consent [S157]. Use the setting for every
   client site, including UAE-only ones [judgment].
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
  recordings; use interviews or usability sessions the client runs instead
  [judgment].

## Clarity settings, read 2026-12-14

Microsoft's own pages, read today [S14300][S14301]:

- **Consent Mode**: in the project, Settings, Setup, turn the
  default cookie setting OFF so Clarity sets no first-party or
  third-party cookie until it receives a valid signal. The page
  says it is on by default only for visitors from the EEA, the UK
  and Switzerland, with stricter enforcement from 31 October 2025.
  UAE visitors are not in that default, so our web build switches it on
  where we made the site; otherwise advise the client's web person
  [S14300].
- **Passing consent**: a listed consent platform (CookieYes at the
  time of reading) or Clarity's Consent API from your own banner.
  The site owner must tell Clarity when a visitor withdraws, so
  that cookies set earlier are removed [S14300].
- **Check it** on a site we build: `clarity('metadata', ...)` shows
  analytics and ad storage as DENIED before a choice and GRANTED after
  acceptance; after a decline `/collect` calls still fire and no
  `_clck` or `_clsk` cookie appears [S14300]. On a client's own site,
  ask for a screenshot of the Clarity settings, never to run code.
- **Masking modes**: Strict masks all content; Balanced (the
  default) masks numbers and email addresses; Relaxed masks no page
  text. Input boxes and drop-downs are masked in every mode and
  cannot be changed [S14301].
- **Overrides**: mask or unmask by CSS selector in Settings,
  Masking, or with `data-clarity-mask="True"` and
  `data-clarity-unmask="true"` on an element; the attribute beats
  the website setting and covers the element's children [S14301].
- **Only admins** change masking. A change reaches new recordings
  only, within about an hour, never past ones [S14301].
- **CSS is not masked**: text inside style sheets or style tags is
  captured, so keep nothing sensitive there [S14301].

## Choosing

Pick by the page and the question, not by habit [judgment].

- Landing page, one form, no account: Clarity, Balanced, consent
  gated. Strict hides the copy a CRO review needs.
- Booking or quote form with phone or ID fields: Strict, or
  exclude the page. Balanced masks digits, not names or free text.
- Patient, client or HR portal: no recording; masking misses free
  text and layout.
- Under 1,000 sessions a month: interviews and five usability
  sessions, run by the client; too few recordings to show a pattern.
- Need "where do they click", not "why": heatmaps only, so less
  personal data is held.
- Client cannot gate scripts by consent: do not install.

Strict first, relax one element at a time with
`data-clarity-unmask`, never the reverse.

## Traps

- Masking set after a recording began: past sessions keep what
  they captured; delete them, do not edit the setting [S14301].
- Banner says "accept" but never calls the Consent API: Clarity
  stays DENIED and loses sessions, or, with Consent Mode off,
  records anyway. Test both paths.
- A selector that matches nothing after a redesign: the masking
  silently stops. Re-check after every release.
- Balanced mode masks digits, so a price or AED figure in a
  heading may be masked too; use `data-clarity-unmask` there.
- Staff watching recordings of named customers: out of purpose.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
