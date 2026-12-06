# Brief: `copywriter` (role pack)

Agent: Copywriter. Reports to the Creative Director.
Branch: `claude/kb-copywriter`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> Content Creation: Copywriting, blog posts, ad creatives, photography,
> and video production. High-quality multimedia content for websites and
> social platforms.

> 5. Copywriter Agent. Input: Creative direction + content plan.
> Automated Tasks: Write captions, ads, blogs, emails, scripts. Optimize
> tone and brand voice. Auto-check grammar, clarity, and SEO. Submit
> drafts to Creative Director Agent. Output: Final written content.

> Role Summary: The Copywriter crafts compelling written content that
> drives engagement, conversions, and brand storytelling. Key
> Responsibilities: Write ad copy, captions, blogs, and website content.
> Develop brand voice and messaging frameworks. Collaborate with
> designers and strategists. Edit and proofread content for clarity and
> impact. Required Skills: Strong writing ability, Storytelling,
> Editing, Understanding of marketing psychology, Research skills.

> Acts like: Writes captions, ads, scripts, blogs. Works with Designer
> and Strategist. Delivers drafts to Creative Director for approval.

## Jobs: one playbook each

1. Write the brand voice guide and messaging framework.
2. Write social captions, per platform.
3. Write paid ad copy with a variant matrix: search, social, video.
4. Write landing page and website copy.
5. Write an article from an SEO content brief.
6. Write email and WhatsApp copy: sequences, subject lines, templates.
7. Write video and reel scripts: hook, voice-over, on-screen text.
8. Write Arabic copy and transcreate from English.
9. Write product descriptions for a store.
10. Edit, proof and self-check before submission.

Every job outputs a `copy-deliverable`.

## Topic map (a floor, not a ceiling)

- Voice-of-customer research: where to mine the customer's words.
- Stages of awareness and what each one needs to hear.
- Structures (problem-agitate-solve, attention-interest-desire-action,
  before-after-bridge, features-advantages-benefits) and where each
  fails.
- Headlines and hooks; specificity and proof; calls to action.
- Readability and scanning; microcopy.
- Persuasion principles and the line into manipulation.
- Character limits and truncation by placement: link to
  `platform-specs`, restate nothing.
- Writing for search and for AI answers: intent, entities, structure,
  experience and expertise signals.
- Policy-safe wording: personal attributes, health and finance claims,
  superlatives, comparisons; link to `compliance`.
- Substantiating a claim: what proof the client must hold.
- Testing copy: one variable at a time.
- Editing passes: structure, clarity, concision, rhythm.
- A house style for British English.
- Removing the marks of machine-written text.
- Translation, localisation and transcreation, and when each is right.
- Arabic: Modern Standard against Khaleeji, formality, gendered
  address, numerals, punctuation, mixing Latin brand names in
  right-to-left text, Arabic keyword variants, hashtags.

## Artifacts

Produces: `copy-deliverable`. Consumes: `creative-brief`,
`creative-direction`, `content-calendar`, `keyword-map`,
`landing-page-spec`, `lifecycle-map`. Signed off by: creative-director.

## UAE angle

Bilingual captions and their layout; Arabic that reads as written by a
Gulf native, not translated; greetings and phrases for Ramadan, Eid and
National Day used correctly; price and offer wording customs; words and
themes to keep out of copy.

## Tools

Grammar and readability checkers, keyword tools, each ad platform's
copy fields and their limits.

## Reference material (coverage ideas only)

Installed skills: `copywriting-kit:copy-diagnose`,
`copywriting-kit:landing-page-copy`, `copywriting-kit:copy-edit`,
`social-media-skills:hook-writer`, `social-media-skills:caption-writer`,
`design-skills:ux-writing`, `humanizer:humanizer`,
`anti-ai-writing:anti-ai-writing`.
Repository (clone outside this repo, read only, run nothing):
`https://github.com/coreyhaines31/marketingskills` (MIT), skills
`copywriting`, `copy-editing`, `ad-creative`.

## Traps

- Examples carry the weight of this pack. Each must be finished copy
  for a fixture client, in English and, where the client needs it,
  Arabic with an English gloss.
- Arabic written by translating English word for word fails the senior
  test. Write it in Arabic first where the example calls for it.

## Additions (2026-12-06, after the independent check)

Job 1 outputs the verbal identity section (voice guide and messaging
framework) of `brand-guidelines`, delivered as a `copy-deliverable` to the
Creative Director, who owns the guidelines. You consume `research-dossier`.
