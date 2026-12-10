ROLE: WORKER

# Brief: industry-playbooks, government, luxury and FMCG

Branch `claude/mb-industry-playbooks-2`. Pack
`skills/industry-playbooks`. Sonnet. 90 minutes.

The sector craft units found that the shared playbooks have no file
for three sectors Dubai agencies win most: government and
semi-government, luxury and premium, and FMCG (packaged goods). Add
one playbook each, built like the pack's existing sector files (for
example `real-estate.md`, `hospitality-tourism.md`): who buys and
how, channels and their roles, the seasons, the measures and
benchmarks with sources, the rules to check (cited from
`compliance`, never restated as law), and hand-offs to the role
packs. Name the creative sector files in plain text where useful
(creative-director, copywriter and graphic-designer each have
`frameworks/sector-government.md`, `sector-luxury.md` and
`sector-fmcg.md`).

- **government.md:** federal, emirate and semi-government buyers;
  tenders and procurement portals; approval chains and lead times;
  identity guidelines; national occasions; accessibility and Arabic
  first; awareness and service-uptake measures.
- **luxury.md:** maisons, boutiques and premium retail; clienteling
  and CRM; events and private sales; the Gulf luxury calendar; no
  discount language; measures beyond clicks.
- **fmcg.md:** distribution and shelf; retail media and quick
  commerce (point to ecommerce and uae-media-buying in plain text);
  Ramadan as the peak; sampling; many-language audiences; measures
  (penetration, rate of sale, share).

Update `choosing-a-playbook.md` and the router in `SKILL.md` (every
file linked directly from `SKILL.md`, 150 lines or fewer, drop no
target). Add sources to `sources.md` (pages read only; a page you
could not open goes inline beside its `[unverified]` tag) and three
eval questions per file in the pack's eval files. Another unit may
add pointer lines to this pack at the same time; touch only the
router lines you need, and the lead resolves any merge.

Reading the web is approved: use `curl -sL` through Bash. Checks as
in `docs/briefs/wave-3.md` shared rules (validate-pack, check-lines,
check-org, npm test, npm run gen, gen:check), all passing. Push only
to your branch; no pull request. Report to the lead session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message and repeat it as
your final message: head commit, checks, files, pointer lines,
compliance findings, left to measure.
