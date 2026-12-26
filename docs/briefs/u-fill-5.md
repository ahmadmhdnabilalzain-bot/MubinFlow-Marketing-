ROLE: WORKER

# Brief: fill craft gaps, fifth wave (units L1 to L10; 4gt-4gx)

Your kickoff message names your unit. Lead:
`session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch `claude/u-fill-<l..>`
from `origin/claude/adoring-franklin-htqrwx`. Time limit 210 minutes.

Follow `docs/briefs/u-fill-m3.md` exactly for everything except the
unit list: its sections "Why", "Done when" (rule 6 places files in
`library/<unit>/` with `index.md`), "Rules", "Scope", "Checks" and
"Report" apply to you word for word. Your unit's topics are in the
summary named below ("Ranked units") and in each agent's own map in
`docs/assessment/craft-map/`. Before writing a topic, open the file
the map names as thin and confirm what is missing.

## Units

- L1 (S9000+): `m1-summary.md` unit M1-02, paid-platform mechanics
  and account safety. Pack: performance-lead. The Meta campaign
  material already in the repo is linked, not repeated.
- L2 (S9100+): `m2-summary.md` units P1 and P2, Google Ads settings
  reference and the other channels (TikTok, Snapchat, LinkedIn,
  DV360, Pinterest, X, Reddit). Pack: ppc-specialist.
- L3 (S9200+): `m1-summary.md` unit M1-11, B2B, retail, PR and
  loyalty. Pack: marketing-strategist.
- L4 (S9300+): `m1-summary.md` unit M1-12, onboarding discovery and
  intake risk. Pack: client-onboarding.
- L5 (S9400+): `m1-summary.md` unit M1-13, improvement methods and
  agency strategy. Packs: operations-manager, managing-director.
- L6 (S9500+): `m2-summary.md` unit S1 and S2, local and technical
  SEO recipes. Pack: seo-specialist. Another unit is editing
  `seo-specialist/uae.md` and
  `seo-specialist/frameworks/locale-redirect-testing.md`: do not
  touch those two files.
- L7 (S9600+): `m2-summary.md` units N3 and N4, analytics tooling and
  the analyst's follow-on topics, in the order its map gives.
  Pack: marketing-analyst.
- L8 (S9700+): `m2-summary.md` units C3, C4 and C5, the copywriter's
  follow-on topics in the order its maps give (`copywriter.md`,
  `copywriter-2.md`). Pack: copywriter.
- L9 (S9800+): `m2-summary.md` units T2, T3 and T4, the social media
  manager's follow-on topics in the order its map gives.
  Pack: social-media-manager. Another unit is editing `trends/uae.md`
  and `trends/frameworks/ramadan-hours.md`: do not touch them.
- L10 (S9900+): `m2-summary.md` units G3 and G4, the Gulf reader's
  follow-on topics in the order its map gives. Pack: gulf-reader.
  Culture files live in `library/g4/`; extend them, never duplicate
  a topic another file holds.

## Notes

- UAE only (4fq): no other country's market, prices, rates, law or
  practice. Where only a foreign source exists, teach the method
  without its figures, tag [judgment], and tell the agent to get the
  UAE fact on the day. A platform's own help pages are fine; quote
  the UAE setting or say it was not shown for the UAE.
- 4gx: every method file and playbook carries a "## Choosing" section
  (kind of brief: fits, does not fit, near alternative and why not),
  and the unit's evals hold at least 8 selection questions (a brief,
  which approach, why not the others).
- Shared packs hold some topics: `design-foundations`, `ffmpeg`,
  `blender`. Link them if the pack already lists them; never repeat
  their content. Links may not leave the pack otherwise: name other
  packs in plain text.
- If SKILL.md would pass 250 lines, join two existing Router items
  about the same subject into one line; never drop a link.
- No people in the loop (4er, 4cx) and nothing routed to the owner
  (4gi). Paid tools are named "needs the owner" and not assumed.
- Law and tax (L4, L5) are described as practice checked against the
  official UAE source of the day; no claim of compliance; the file
  says the client's or agency's adviser confirms.
- Do not commit `package-lock.json`. Do not run `npm run gen`; the
  lead regenerates after merging.
