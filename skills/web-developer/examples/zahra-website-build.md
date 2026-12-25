# Built website, one record for each build round (`website-build`)

- Client: Zahra Home Furnishing (fictional)
- Version: v2, 2026-12-12
- Author: `web-developer`
- Status: signed off
- Built from: `website-copy` v2, `website-visuals` v1,
  `website-motion` v1, `measurement-plan` v1, `website-build` v1
- Reviews: `quality-reviewer`: agree, 2026-12-13; `cro-specialist`:
  agree, 2026-12-13; `seo-specialist`: agree, 2026-12-13;
  `creative-director`: agree, 2026-12-14
- Sign-off: `operations-manager`, 2026-12-15

## Round
- Round: 2.
- Staging URL: https://staging.zahra.example/ (password, noindex).
- Build reference: commit 7be41d2, 2026-12-12.
- Depth: film. A short muted loop of light and a slow push-in on the client's
  own sofa, generated from their photograph, on the Home hero. Why: a buyer of
  furniture wants to see the cloth and shape as in a room; a still cannot.
- Pages built: / (lang en, dir ltr, changed); /ar/ (lang ar, dir rtl,
  changed); /collections/ (lang en, dir ltr, unchanged); /ar/collections/
  (lang ar, dir rtl, unchanged); /contact/ (lang en, dir ltr, new);
  /ar/contact/ (lang ar, dir rtl, new).
- Changed since the last round: hero image recompressed and the
  mobile menu fixed after round 1; contact pages added from the signed
  copy.

## Build and tests
- Checks:

| Check | Result | Evidence |
|-------|--------|----------|
| Links on all six pages | pass | crawler report, 0 broken |
| Keyboard pass, both languages | pass | notes in the build folder |
| Contact form delivers | pass | 3 test sends reached the mailbox |
| Phone at 360 px, Arabic | pass | screenshot r2-ar-360.png |

- Lab: LCP 2300 ms, CLS 0.03, weight 410 KB; throttled mobile
  profile, 2026-12-12.

## Tracking
- Events:

| Event | Trigger | System that records it | Test method | Result |
|-------|---------|------------------------|-------------|--------|
| view_item | collection page load | analytics | preview, debug | once |
| generate_lead | server accepts form | analytics, Ads | test lead | once |
| click_whatsapp | tap on chat link | analytics | preview | once |

- Published version name: zahra-site v4 2026-12-12.

## Findings of the last round
- p1, `quality-reviewer`, blocking: mobile menu hides the language
  switch. Answer: switch moved into the menu, checked at 360 px.
  Closed by: `quality-reviewer`.
- p2, `seo-specialist`, blocking: Arabic home has no canonical.
  Answer: canonical added, hreflang pair checked. Closed by:
  `seo-specialist`.
- p3, `cro-specialist`, note: phone number below the fold. Answer:
  kept, the brief puts the form first. Closed by: `cro-specialist`.
- p4, `creative-director`, note: hero crop loses the sofa. Answer:
  crop moved up 8 percent. Closed by: `creative-director`.

## What is left
- Arabic 404 page text waits for the copywriter.
- Final image weights wait for `website-visuals` v2.

## Grade
- Depth: film. The loop on the Home hero, made in advance; a buyer of
  furniture wants to see the cloth and shape as in a room.
- Level: weekend.
- Premium: no.
- Authored 3D: none.

## Review loop
- Not applicable: weekend grade, not premium; no scroll films were
  reviewed.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Arabic 404 page text | `copywriter` | 2026-12-18 |
| Final image weights | `generation-specialist` | 2026-12-19 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `seo-specialist` | check the search basics on staging | 2026-12-17 |
| `cro-specialist` | audit the page set before approval | 2026-12-18 |
| `marketing-analyst` | confirm each event reaches its system | 2026-12-17 |
| `performance-lead` | read the build before the campaign | 2026-12-19 |
