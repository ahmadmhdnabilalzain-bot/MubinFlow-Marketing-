ROLE: WORKER

# Brief: what each agent must master to be the best agency in Dubai

The owner's direction (`LEDGER.md` 4by): every agent masters its
job at the level of the best marketing agency in Dubai, and the
knowledge it lacks is added. This unit finds the gaps; build units
follow from your report. Your kickoff message names your group.

## Groups

- `lead`: managing-director, account-manager, client-onboarding,
  marketing-strategist, marketing-analyst, trend-analyst,
  community-manager, social-media-manager, project-manager,
  operations-manager.
- `creative`: creative-director, copywriter, graphic-designer,
  arabic-editor, generation-specialist, film-editor, colourist,
  sound-designer, compositor, quality-reviewer.
- `performance`: performance-lead, seo-specialist, ppc-specialist,
  cro-specialist, crm-email-specialist, web-developer, and every
  shared pack not owned by a role (`uae-market`,
  `industry-playbooks`, `platform-specs`, `compliance`,
  `ecommerce`, `measurement`, `ai-search`, `video-production`,
  `video-editing`, `motion-design`, `media-generation`, and the
  rest under `skills/` that no role owns).

## Method, per agent

1. Its job in our workflow: `org/org.json`, `org/artifacts.json`,
   `agents/<id>/agent.md`, the documents it makes and signs.
2. The bar: what a senior in that role at the strongest agencies
   in Dubai and in the world masters in 2026, from the live web
   (agency case studies, award entries such as Cannes Lions, Dubai
   Lynx and the MENA Effies, platform certifications, job
   descriptions of senior roles, practitioner sources), and
   `docs/plan/stronger-than-any-agency.md`, `LEDGER.md` 4ap and
   4ax. Include what is new in 2026 (platform changes, AI search,
   UAE rules such as the Media Council's advertiser permit and the
   data protection law, Arabic and Gulf audience practice).
3. What its packs hold today: read them, do not guess.
4. The gaps, ranked by how much they cost a client's result. For
   each: what to add, which pack (an existing one, or a new pack
   with its id), sources to start from, and a size (one build unit
   is about 150 minutes for a Sonnet worker).

## Out of scope

You change no pack. You write only
`docs/research/mastery-audit-<group>.md` (split into numbered parts
if over 300 lines). No client name or figure. Facts that can change
are cited with the day read.

## Report

Branch `claude/audit-<group>`, from `main`, push the file there.
Send the lead (with `send_message`) the ranked list of build units
for your group, each with pack, gap, size, and repeat it as your
final message. Timebox: 120 minutes; progress line at 60.
