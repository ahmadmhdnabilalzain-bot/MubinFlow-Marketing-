ROLE: WORKER

# Brief: the links unit, part 2 (still collecting)

This file continues `links-unit.md`, which reached its length limit.
The rules at the top of `links-unit.md` apply to every line here:
role packs name other packs in plain text, shared packs are linked
from `SKILL.md` as `../<pack>/SKILL.md`, and a `SKILL.md` at 150
lines takes the pointer inside a topic file instead.

## Fourth batch (gcc-markets)

Holders:

- marketing-strategist: "For any plan that reaches Saudi Arabia,
  Qatar, Kuwait, Bahrain or Oman, load gcc-markets for the market
  file, its rules and its language before choosing channels."
- account-manager: "When a client asks to extend to another Gulf
  market, load gcc-markets and name the permits and language review
  that market needs before agreeing a date."
- managing-director: "Before pricing or scoping work outside the
  UAE, load gcc-markets for the permits, review steps and lead
  times that change the cost."
- social-media-manager: "When a post or creator runs in another
  Gulf market, load gcc-markets for that market's platform mix and
  creator-permit rules."
- trend-analyst: "When a trend is read for another Gulf market,
  load gcc-markets for that market's platforms and calendar."

Pointers:

- compliance, the creator-permit file: Saudi creator permits
  (Mawthooq, per GAMR) are in gcc-markets.
- uae-market neighbouring-markets.md: replace the last
  influencer-licensing paragraph marked [unverified] with a pointer
  to gcc-markets.

## Fifth batch (V-meta verify)

- ppc-specialist: Meta's text generation for ads offers no Arabic;
  images Meta's tools make are labelled "AI info" (see
  community-manager and quality-reviewer sources).
- every pack that cites C2PA 2.1: the current specification is 2.5.
  Search with `grep -rn "C2PA 2.1" skills` and update each line with
  its source.
- video-production and social-media-manager: Instagram trial reels
  need a follower minimum, and scheduling allows 25 posts a day up to
  30 days ahead; the figures and sources are in social-media-manager.
- ecommerce: TikTok Shop has no UAE or Saudi seller portal (see
  social-media-manager sources).
- crm-email-specialist: search for "0.0577" and "72 hours". The
  verified figures are AED 0.0576 for a service message and a free
  window of up to 7 days (community-manager whatsapp files).

## Sixth batch (performance-lead, Google and media adapters)

- ppc-specialist: AI Max and Performance Max beta status and any
  Google credits stay [unverified]; see performance-lead
  platform-rep-advice.md.
- social-media-manager and compliance: approving machine-made
  creative before it runs is in performance-lead
  automation-governance.md.
- ecommerce: Amazon and noon credits and managed-service minimums in
  the UAE stay [unverified]; see performance-lead
  platform-rep-advice.md.
- google-data adapter-today.md: drop five gaps now closed in code
  (time to first byte, 401 and 403 reasons, the search bucket,
  batchGetStats, the 30-day keep). youtube-quota.md: batchGetStats
  takes up to 50 ids, part names contentDetails, id, snippet and
  statistics, and has its own bucket of 10,000 calls a day and 600 a
  minute (read 2026-12-10 on the batchGetStats reference page).
- higgsfield adapter.md, gemini adapters-today.md and elevenlabs
  adapter-and-gaps.md were updated by the adapter unit; check only
  that no line contradicts them.

Compliance findings are collected in `compliance-findings.md`.
