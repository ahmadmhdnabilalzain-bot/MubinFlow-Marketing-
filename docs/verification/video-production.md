# Verification note: video-production

Branch: `claude/kb-video-production`. Shared knowledge pack.

## What was built

- `skills/video-production/`: `SKILL.md` (router, principles,
  definition of done, acting alone), 17 topic files, `sources.md`
  (26 sources).
- `evals/video-production/`: `questions.md` (25 questions),
  `scenarios.md` (10 scenarios), `rubric.md`.

## Coverage map

1. Short-form structure and retention: `structure.md`
2. Pre-production: `preproduction.md`
3. Shooting on a phone: `phone-shooting.md`
4. Photography by subject: `photography.md`
5. Talking head and founder-led: `talking-head.md`
6. Creator and customer content, rights: `ugc-and-rights.md`
7. Editing: `editing.md`
8. Captions and subtitles, Arabic and English: `captions.md`
9. Music and sound: `music-and-sound.md`
10. AI video, voice, avatars: `ai-video.md`
11. Programmatic video: `programmatic-video.md`
12. Repurposing: `repurposing.md`
13. Live video: `live.md`
14. Releases, permits, drones by emirate: `permits-and-consent.md`
15. Accessibility: `accessibility.md`
16. Quality checklist: `quality-checklist.md`
17. Budgets and roles: `budgets-and-roles.md`

## Checks

- `node tools/validate-pack.mjs skills/video-production`: pass.
- `node tools/check-lines.mjs`: pass.

## What remains

- Permit routes for Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah and
  Fujairah are marked `[unverified]`.
- UAE cybercrime and copyright statements rest on secondary commentary;
  the primary texts were not opened.
- Remotion pricing details were not confirmed; the licence page is
  cited for the existence of terms only.
- Platform rules for live length and eligibility on Instagram,
  Facebook and TikTok are marked `[unverified]`.
- Arabic caption rules are judgment; no primary Arabic subtitle style
  guide was found.
- Shared packs linked (platform-specs, uae-market, compliance,
  measurement, ecommerce) are deferred until merged.

## Alignment pass (2026-12-06)

- Permit, drone and filming rules moved to a pointer to the compliance
  pack; `permits-and-consent.md` keeps the production steps. Seven
  sources and five questions were replaced with it.
- Hook window, file naming, platform-specs and measurement links, the
  words standard and the regulated-sector order were aligned.
