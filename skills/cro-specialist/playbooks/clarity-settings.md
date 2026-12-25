# Playbook: Microsoft Clarity, set up, mask, read

Verified: 2026-12-14. Masking modes, default Balanced, admin-only masking
and the no-retroactive rule re-read on Microsoft's masking page [S4202];
retention from the FAQ [S18133]. Not run: no Clarity project here.

## Trigger

A site needs behaviour data: heatmaps, recordings, rage clicks. Read
[CRO tool build](cro-tool-build.md) first. Privacy limits are in
[session replay and privacy](../frameworks/session-replay-and-privacy.md).

## Inputs

The pages in scope, the form and payment pages, the consent method,
the person who can edit the site, and the question to answer.

## 1. Install and project

- Decision rule: one Clarity project per site (one domain family),
  installed by tag manager or the code snippet in the head. Clarity
  is free, with no paid tier to upgrade to [S4201].
- Default: tag manager, fired after consent; admin role held by the
  client, whose team installs it; only admins change masking [S4202].
- Depart when: a platform blocks head code; use its plugin and say so.
- Trap: two projects on one site, so the data splits.

## 2. Masking mode

- Decision rule: Clarity has three modes. Strict masks all content,
  Balanced masks sensitive content (numbers and email addresses),
  Relaxed masks none; inputs and drop-downs are masked in every mode
  [S4202]. The default is Balanced [S4202].
- Default for clinics, finance and any form with personal data:
  Strict. For a menu or catalogue site: Balanced.
- Only admins change masking; a change affects new recordings only,
  can take up to an hour, and cannot be applied backwards [S4202].
- Depart when: the question needs to read page text in recordings and
  the page holds no personal data; unmask that element only.
- Trap: switching to Relaxed to "see more", then finding a patient's
  name or a phone number in a recording that cannot be re-masked.

## 3. Consent and cookies

- Decision rule: with Consent Mode on, Clarity sets cookies only after
  a valid consent signal [S4205]. It is on by default for the regions
  the vendor names, which do not include the UAE; those visits need a
  signal for full features from 31 October 2025 [S4205].
- UAE use: visitors opt in before the recording tag loads, through
  the client's consent banner and the privacy notice the client
  approves. No claim of legal compliance is made here.
- Default: pass the consent state from the banner with
  `window.clarity('consentv2', {ad_Storage, analytics_Storage})`, each
  `"granted"` or `"denied"`; the older `consent` call is deprecated
  (learn.microsoft.com/clarity, read 2026-12-24). Keep cookies off
  until consent.
- Trap: a banner that loads Clarity before the choice is made.

## 4. Custom tags, events and identifiers

- Decision rule: tag what you need to filter on and nothing personal.
  `clarity('set', key, value)` adds a tag; `clarity('event', name)`
  marks an action; `clarity('identify', ...)` sets custom ids [S4204].
- Default tags: language (`ar` or `en`), page template, offer, branch.
  Events: `whatsapp_click`, `booking_submit`.
- Trap: sending a name, phone or email as the custom id.

## 5. Heatmaps

- Types: click, scroll, area, conversion and attention maps; built
  in seconds from collected sessions; no traffic minimum [S4203].
- Decision rule: click maps for calls to action, scroll maps for
  fold and length, conversion maps for what converters clicked.
- Default: separate maps for mobile and desktop and for each
  language version; at least a few hundred sessions per map
  [judgment].
- Trap: reading a heatmap with 40 sessions, or averaging mobile and
  desktop.

## 6. Recordings

- Decision rule: watch with a question. Filter by device, language
  tag, a conversion event [S4201], or a rage-click or dead-click
  signal [unverified]. Watch 20 recordings per segment; more only while
  new ones show something new [judgment].
- Default: segment converters against non-converters on one page.
- Trap: choosing the odd recording; patterns need counts. Write the
  count, not the anecdote.
- Retention, read 2026-12-14 from Clarity's FAQ [S18133]: recordings
  are kept 30 days; favourited recordings and a randomly selected
  sample are kept up to 9 months; labels are kept up to 9 months, up to
  1,000 labels a project; Clarity says it applies no sampling and no
  traffic limit and is free. So favourite the recordings that back a
  finding the day you watch them, or the evidence is gone in a month.

## 7. Copilot, integrations and export

- Copilot summarises recordings and heatmaps [S4201]. Treat it as a
  lead to check against a second source, not a
  finding.
- Connect Google Analytics 4 only where consent covers both
  [unverified]. Data export and API limits: read the vendor page
  before relying on bulk export [S4201].

## Heatmap details, re-read 2026-12-14 [S4203]

- Maps are built from sessions already collected, in seconds, with no
  minimum traffic [S4203]. No minimum is not the same as reliable: keep
  the few-hundred-sessions rule here.
- Click maps count clicks on elements, not screen position, so they stay
  accurate across viewport sizes and responsive layouts [S4203]. A map
  from a desktop width is not a phone map; filter by device.
- The URL-parameters toggle matters: on, the map matches the URL and its
  parameters exactly; off, it matches every URL starting with the value
  [S4203]. For campaign pages with UTM tags, turn it off or each tagged
  URL gives a thin map.
- Maps can be made for one page or a group of pages [S4203].

## Choosing

- Question about a call to action: click map, mobile and desktop apart.
- Question about page length or order: scroll map on the page group.
- Question about what converters did: conversion map plus a recording
  sample of converters.
- Clinic or finance client: Strict masking, event tags only, no
  recordings of the booking confirmation.
- Under a few hundred sessions a month on the page: skip maps; run
  five task-visitor runs instead.

## More traps

- UTM-tagged landing URLs splitting one page into many thin maps.
- Calling a cold map "ignored" when the element is below the fold.
- Reading a heatmap as the reason; it shows where, not why.

## Quality gate

The check `scripts/check-cro-tooling.mjs` runs on your plan and must
show no errors; the lead reads the masking choice against the
page's data.

## Hand-off

Settings chosen, masking mode and why, segments watched with counts,
and what was not looked at.
