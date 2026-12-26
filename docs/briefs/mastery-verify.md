ROLE: WORKER

# Mastery build: verify the open facts

Three units: V-meta, V-research and V-media. Each takes over packs whose
first worker could not open some pages. The network is now open to the
public web, and the owner approved that on 2026-12-10. Read every URL
in your section with `curl -sL` or a script. Fetching these pages is the
task.

## Goal and done when

Every `[unverified]` tag on your branches has been checked against a page
you opened:

- **Confirmed:** cite the page as a new or existing source in
  `sources.md`.
- **Wrong:** correct the fact, then cite.
- **Still no page:** leave the fact `[unverified]` and name the URL and
  the refusal in your report.

Also do the extra items listed for your packs.

Done when:

- the count of `[unverified]` per pack is lower, or each remaining one
  is explained;
- each branch passes the checks below;
- the report is sent.

## Rules

- Follow `docs/standards/knowledge-pack.md`, section 5. Open the page and
  read the statement before you cite it. Primary sources first.
- Work branch by branch:
  1. `git fetch origin <branch>`
  2. `git checkout -B <branch> origin/<branch>`
  3. Edit, then commit.
  4. `git push -u origin <branch>`
- In scope: `skills/<pack>/`, `evals/<pack>/`,
  `docs/verification/<pack>.md` and that pack's generated files.
- Out of scope: everything else, including other packs, org/, LEDGER,
  HANDOVER and briefs.
- Do not edit a pack's SKILL.md beyond a link line. Creative-director's
  SKILL.md is near its 150-line cap.
- Use fictional clients only. Make no paid calls and contact nobody.
- Every line is at most 80 characters. Use British spelling. Make no
  compliance or certification claims.
- If a site refuses automated fetches (403 or a bot wall), try the
  site's other official page once (help centre, developer docs or a
  PDF), then move on.

## Checks, per branch

```
pnpm install --frozen-lockfile
node tools/validate-pack.mjs skills/<pack>
node tools/check-lines.mjs
node tools/check-org.mjs
npm test
npm run gen:check
```

## Time and report

About 120 minutes. Send the standard's section 10 report for each branch
to the lead session, `session_013JoX2f6CmJZ8tHqNeYqcwr`, and repeat it
as your final message. Add:

- tags before and after;
- each URL that refused, and its status;
- every pointer line or compliance finding for another pack.

## V-meta

**social-media-manager**, branch `claude/mb-social-media-manager`. Read:

- https://developers.facebook.com/docs/whatsapp/pricing/
- https://developers.facebook.com/docs/whatsapp/pricing/updates-to-pricing/
- https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in/
- https://business.whatsapp.com/policy
- https://www.whatsapp.com/legal/business-solution-terms

**social-media-manager**, branch `claude/mb-social-media-manager`.
Read:

- https://developers.facebook.com/docs/whatsapp/pricing/
- https://about.instagram.com/blog/announcements
- https://help.instagram.com/ (trial reels, scheduling)
- https://seller-uk.tiktok.com/ and the TikTok Shop region list
- the WhatsApp Business Solution Terms, the AI-provider clause

Also write the AI-provider part the first worker did not reach.

**operations-manager**, branch `claude/mb-operations-manager`. Read:

- https://www.anthropic.com/legal/subprocessors
- https://ai.google.dev/gemini-api/terms
- https://elevenlabs.io/subprocessors
- the uaelegislation.gov.ae page for Federal Decree-Law 45 of 2021
  (PDPL), Article 4. If it refuses, use https://u.ae and the UAE Data
  Office pages.

**quality-reviewer**, branch `claude/mb-quality-reviewer`. Read:

- https://www.meta.com/help/artificial-intelligence/355108217670024/
- transparency.meta.com, the page on labelling AI content
- about.fb.com news, April 2024, Meta's approach to labelling
  AI-generated content and manipulated media
- https://spec.c2pa.org/
- support.tiktok.com, the AI-generated content page
- https://support.google.com/youtube/answer/14328491
- https://elevenlabs.io/docs (search for AI labels)

**copywriter**, branch `claude/mb-copywriter`. Read:

- https://www.facebook.com/business/help/ (text variations, the
  Advantage+ creative text limit)
- https://ads.tiktok.com/help/ (creative best practices)
- https://www.radiocentre.org/clearance/
- the Pellegrino 2011 speech-rate study, *Language* 87(3)

## V-research

**creative-director**, branch `claude/mb-creative-director`. Read:

- https://system1group.com/ (Star rating, Spike, the Test Your Ad pages)
- https://ipa.co.uk/knowledge/publications-reports/the-long-and-the-short-of-it/
- https://marketingscience.info/ (distinctive assets)
- https://www.facebook.com/business/ (Ramadan hub)
- https://forbusiness.snapchat.com/ (Ramadan 2026)
- https://www.dubailynx.com/ (winners, Lunar Treats)

Then add the missing season scenarios and the rubric lines named in the
branch's verification file.

**marketing-analyst**, branch `claude/mb-marketing-analyst`. Read:

- https://www.effie.org/ (entry kit, judging)
- https://developers.google.com/meridian
- https://facebookexperimental.github.io/Robyn/
- https://ipa.co.uk/ (60:40)
- https://support.google.com/google-ads/answer/10285723
- https://support.google.com/google-ads/answer/9049373
- https://www.facebook.com/business/help/ (brand lift)
- https://ads.tiktok.com/help/ (brand lift)

Leave the validate-pack failure on `templates/effectiveness-case.md`. The
lead adds its artifact id later. Do not rename the file.

**managing-director**, branch `claude/mb-managing-director`. Read:

- https://www.wpp.com/en/investors
- https://www.omnicomgroup.com/investor-relations/
- the primary pages behind section 6's figures

**marketing-strategist**, branch `claude/mb-marketing-strategist`.
Read:

- https://www.nma.gov.ae/en/who-we-are/initiatives/advertiser-permit
- https://www.facebook.com/business/help/ (partnership ads)
- https://ads.tiktok.com/help/ (Spark Ads)
- https://www.rta.ae/ (outdoor advertising manual)
- https://www.fcsc.gov.ae/ (population)

**small closes**, branch `claude/mb-small-closes`, packs
project-manager, client-onboarding and social-media-manager. Read the NMA
advertiser-permit page above for the lead times.

## V-media

**arabic text**, branch `claude/mb-arabic-text`, packs
generation-specialist and arabic-editor. Read:

- https://developers.openai.com/ (image prompting)
- https://ai.google.dev/gemini-api/docs/image-generation
- https://deepmind.google/models/gemini-image/
- https://higgsfield.ai/ (the changelog entry for Nano Banana 3)
- https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617
- https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/

Add Nano Banana 3 to `model-families.md` if a page confirms it. Settle
the clash between the Netflix kashida rule and punctuation-and-marks
rule 5 by citing the page.

**film-editor**, branch `claude/mb-film-editor`. Read:

- https://engineering.fb.com/ (HDR Reels posts)
- https://www.itu.int/rec/R-REC-BT.2100
- https://support.tiktok.com/ (HDR upload)
- https://help.instagram.com/ (upload quality)

**graphic-designer**, branch `claude/mb-graphic-designer`. Read:

- https://helpx.adobe.com/after-effects/using/text-layers.html (the
  Arabic composer)
- https://pmg.ae/
