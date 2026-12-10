ROLE: WORKER

# Brief: compliance, mastery build

Branch `claude/mb-compliance`. Pack `skills/compliance`. Sonnet.
About 150 minutes.

## Goal

Every worker in the mastery build met rule changes and gaps while
building other packs. They are collected, unchecked, in two places.
Your unit reads each one at its primary source, then brings the
compliance pack up to date with it, so that an agent preparing work
for a UAE client finds the current rule, its source and its date,
and knows when to stop and ask a person.

Done when every item in both lists is either written into the pack
with its source, or reported back as unreadable with the URL tried;
the new files below exist; and every check passes.

## Inputs

1. `docs/briefs/compliance-findings.md`: every section.
2. `docs/briefs/links-unit.md`, section "### compliance".
3. `docs/briefs/links-unit-2.md`: the lines that name compliance.

## Rules

- Follow `docs/standards/knowledge-pack.md` and the shared rules at
  the top of `docs/briefs/wave-3.md`. Reading the web is approved;
  use `curl -sL` through Bash.
- Read the law, the regulator's page or the platform's own policy
  before writing a line. A news report is a lead, not a source: tag
  what rests on one `[unverified]` and name the primary text still
  needed.
- Write each rule as what it says, who issued it, its number and
  date, where it applies (federal, emirate, free zone, platform),
  and what an agent does about it. Never write that work "complies"
  or "is compliant", and claim no certification or regulator
  acceptance. Where judgement is needed, the line says to stop and
  send the question to a person.
- **Every new file is linked from `SKILL.md`.** The validator checks that
  each `.md` file in a pack is linked directly from `SKILL.md`, and
  allows one folder level below the pack root. A sub-router does not
  satisfy it. Near 150 lines, tighten router wording or let several
  links share one compact entry; drop no target.
- Only `skills/compliance`, `evals/compliance` and the regenerated
  `agents/compliance` change. Pointer lines for other packs go in
  your report.

## Work

1. **Each finding.** Work through the inputs in order and update the
   file each names (for example `ai-generated-content.md`,
   `electronic-marketing.md`, `advertiser-and-creator-permits.md`,
   `cookies-and-tracking.md`, `data-protection.md`,
   `real-estate-advertising.md`, `food-supplements-cosmetics.md`).
2. **New file `ads-in-ai-answers.md`.** Ads inside AI assistants and
   AI search: OpenAI's ad policy, Google's ads in AI Overviews and AI
   Mode, Microsoft's ads in Copilot. Which categories are barred or
   need approval, which markets, disclosure, and what an agent checks
   before planning such a buy.
3. **New file `outdoor-and-site-permits.md`.** Dubai Decree 6/2020
   and the site-permit regime, Mada Media's unified platform (since
   April 2025), the Dubai Municipality Advertising Content Regulation
   Guidelines (17 Oct 2026), Abu Dhabi Law 2/2012 and the northern
   emirates; who applies (owner of the site, agency or advertiser)
   and lead times. Point to uae-media-buying public-space-rules and
   out-of-home for craft.
4. **New file `gulf-markets.md`.** One page that points to
   gcc-markets for Saudi Arabia, Qatar, Kuwait, Bahrain and Oman, and
   records the creator-permit rules the build found: Saudi Mawthooq
   (GAMR), Kuwait Decree-Law 102/2026, Oman's Media Law executive
   regulations Articles 89 and 90. Read each primary text.
5. **New file `change-watch.md`.** A dated table of every rule
   change the build found (rule, issuer, effective date, files it
   touches, next check date), and how the pack stays current: which
   regulator and platform pages to re-read, how often, and who is
   told. Next full review: 2027-03-10.
6. **New file `permit-chain-check.md`.** Before anything is
   published or bought, who must hold which permit or licence (the
   advertiser's trade licence, the agency, each creator, the site
   owner, the platform's own verification) and where the number is
   recorded. A short checklist an agent runs and a person signs.
7. **Data protection point.** Settle and record, from the text of
   Federal Decree-Law 45 of 2021, whether marketing to a person in
   the UAE needs opt-in consent or can rest on another ground. Read
   Article 4 (scope and exclusions) and the consent and
   lawful-ground articles; say whether executive regulations have
   been issued, with the source. If the text cannot be read, leave
   it `[unverified]` with the URLs tried.
8. **AI labelling.** Bring `ai-generated-content.md` to the current
   C2PA specification (2.5), Meta's "AI info" label, Google's IPTC
   TrainedAlgorithmicMedia rule for Merchant Center, and the
   agency's own disclosure record (one line per piece: tool, edit,
   label applied). Note in your report that an artifact id
   `disclosure-record` is planned; do not add it to `org/`.
9. **Evals.** Add `evals/compliance/scenarios-mastery.md` with at
   least eight scenarios (one each for items 2 to 8, plus one
   WhatsApp case) and `evals/compliance/rubric-mastery.md`, on the
   pattern of the existing eval files. Fictional clients only.

## Checks

```
pnpm install --frozen-lockfile
node tools/validate-pack.mjs skills/compliance
node tools/check-lines.mjs
node tools/check-org.mjs
npm test
npm run gen
npm run gen:check
```

Commit the regenerated agent files. Push only to your branch; open no
pull request.

## Report

To the lead session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
send_message, and repeat it as your final message: head commit, each
check's result, each input item with its outcome (written, with file
and source; or unreadable, with the URL), pointer lines for other
packs, and what is left to read.
