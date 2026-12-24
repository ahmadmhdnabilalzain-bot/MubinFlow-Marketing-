# Government: sector creative judgement

Verified: 2026-12-14 (design system 4.0.4, national policy)
[S38910][S38911][S38912][S38913]

Load for ministries, authorities, municipalities, public-benefit
campaigns and any work that carries a state symbol. The agency is a
guest in someone else's identity here. Rules live in compliance.

## UAE Design System defaults and national policy (federal work)

Read when the client is a federal entity or the brief says "follow
the UAE Design System". A private client is not bound; use it as a
reference. Fonts and tokens are in `design-foundations`; these are the
layout and colour defaults a creative director checks (design system
4.0.4, TDRA) [S38910].

- Breakpoints (min width): xs 480, sm 640, md 768, lg 1024, xl 1280, 2xl 1536 px
- Approach: mobile first, start at 320 px, fluid layout
- Container: `aegov-container`, one per section, never one wrapper
- Container side padding: 12 px below 640; 20 at sm; 14 at md; 24 at lg and up
- Container maximum: 1536 px, inner content 1488 px, centred
- Grid: 6 columns (1/6 = 16.667%), 4 and 3 columns by width; 12 only for large
  screens
- Gutter: 24 px (`gap-6`) on large screens; 16 px (`gap-4`) smaller
- Spacing unit: 0.25rem (4 px); steps of 2 px to 16 px, then 4 px to 48 px
- Between blocks, sections: 32 to 48 px; 48 to 96 px
- Direction: logical properties (`ps-`, `me-`, `text-start`); Arabic mirrors
- Primary, secondary: `color-primary` aegold, `color-secondary` camel
- Support colours: `color-primary-support` camel, `color-secondary-support`
  desert
- Neutrals: environment `whitely` (50 to 500 only), `slate`; text AE Black
- Ministries: core palette fixed, no exceptions
- Authorities: core palette recommended; may swap the primary colour
- Own palette: add as a new colour, ramp 50 to 950, never replace one
- Component background: `#90702a`, not the brand gold `#B68A35` [S41001]
- Contrast: 4.5:1 text, 3:1 large text and graphics (WCAG 2.2 AA)
- Gradient: same tonality (950 to 50); none between UAE Green and UAE Gold
  [S41001]
- Background pattern: 8% darker than its section's background; on white
  (#FFFFFF) not darker than #EBEBEB. Not on the home page, except a section
  before the footer. Inner pages only above 4.5:1 [S41001]
- Roboto (English body): 300, 400, 500, 700; 600 is not loaded, use
  `font-medium` or `font-bold` [S41002]
- Full facts: design-foundations `interface/uae-design-system.md`

- Full-width sections only for a hero or a campaign site; keep text in
  a container. Lines get too long from 2 500 px [S38910].
- Check a campaign landing page against the table before sign-off;
  a creative that breaks a row goes back with the row named.

National Digital Accessibility Policy (TDRA, March 2024) [S38911]
[S38912]:

- Applies to: federal ministries, authorities, institutions; semi-government
  entities, contractors and service providers; others encouraged (Article 3)
- Minimum: public service sites meet WCAG 2.1 AA (Article 10, Annex 1)
- Protected: people of determination; senior citizens, aged 60 or over (Article
  1)
- Involvement: no decision without them (Article 4)
- Officer: each federal entity names a Digital Accessibility Officer (Article 6,
  Annex 2)
- Statement: policy and statement on sites and apps (Article 12)
- Journeys: several channels; accessibility info in service cards (Article 11)
- Indicators: entities train staff (sign language included) and report; TDRA
  reviews yearly through the Digital Government Enablers Indicators (Articles 6,
  8, 14)

Sign language for service videos [S38911][S38913]:

1. Which: important prerecorded video, such as service guides; the
   policy feature maps to WCAG 1.2.6 (Level AAA), sign-language
   interpretation of prerecorded audio in synchronised media.
2. How: an interpreter in the video stream (technique G54), or a
   synchronised interpreter video the player overlays or shows in
   another viewport (G81).
3. Beside it, not instead of it: captions (1.2.2, A), audio
   description (1.2.5, AA) and a transcript.
4. The interpreter is a person fluent in the signing language of the
   audience, filmed by the client; a Deaf reviewer the client arranges
   approves the cut. The policy and the
   source give no minimum frame size or length: say "not stated".
5. Packaging: allow a picture-in-picture area that stays clear of
   captions and the logo; deliver a clean version and a signed version.

Worked case: a ministry's 90-second "renew your licence" guide. The
brief lists captions only. Add: signed overlay (G81) as a second file,
audio description track, transcript on the page; state that 1.2.6 is
AAA and that the policy names sign language as a feature, not a
percentage of videos. Note: the policy PDF itself was not opened;
articles are as quoted by the design system's accessibility page.

## What the client buys

A public entity buys a behaviour change (renew, register, recycle,
drive slowly), trust in a service, or a place in a national story.
It is judged by uptake of the service and by not embarrassing the
state, in that order [judgment]. A government brief often has two
audiences at once: the public, and a chain of senior reviewers.

## What great work looks like

- The UAE Government Media Office "Warm Winter" livestream (2022):
  a creator streamed from a glass room for 12 days while viewers
  donated. The organisers reported more than 110,000 families helped
  [S65]. Craft lesson: a state message carried by a
  trusted creator and a live, countable act, not by a slogan. The
  figures are organiser statements.
- The National Policy for Empowering People of Determination shows
  how the state names its own programmes: the official platform uses
  the term in the policy's title [S66]. Use that wording in public
  campaigns, and see what it means for work below.

## The craft rules

1. **Identity first.** A federal or local entity has an identity set
   and its own comms rules. Ask for the guidelines before the first
   concept. A campaign lives inside the entity logo, colours, type
   and tone, and adds its own device only where the guidelines allow.
   Done when the brief names the document and its owner [judgment].
2. **Tone**: formal, warm, never casual about the state. Plain
   language, one action, a benefit to the person. No slang, no
   sarcasm about institutions, no jokes at the expense of a service
   user. Humour is allowed when it is gentle, the character is the
   citizen and the entity is the helper [judgment].
3. **National days and occasions**: National Day and Eid Al Etihad
   (2 and 3 December) (uae-market calendar), Flag Day, Ramadan,
   Eid. Use the entity's own greeting and the year's official
   identity under its issued rules; never alter it. Do not make a
   product promotion out of the nation (see
   [cultural sensitivity](cultural-sensitivity.md)).
4. **Leaders and symbols.** No ruler's image, name or quote unless the
   client's protocol office provides and approves the exact official
   portrait. Flag, emblem and anthem follow the issued guidelines; if
   the client has not supplied them, do not use them. The agency
   never makes a custom portrait or smart likeness of a leader.
5. **People of Determination.** Use the official term. Show people as
   themselves in ordinary roles; no pity music, no "overcoming"
   frame, no actor playing a disability, no one as a "before". Ask the
   client to consult a person with the experience before concept. Make the
   creative itself accessible: captions, audio description or plain text
   equivalents, high contrast, large
   targets, sign language where the service offers it.
6. **Approval chains shape the timeline.** Typical path: entity comms,
   legal, protocol, the entity head, sometimes a government media
   office. Build the timeline backwards from the on-air date and add
   a review lap for each approver [judgment]. A Ramadan or National
   Day date does not move; the content must be locked early.
   Record every approval in the `review-decision`.
7. **One call to action** and one official route (website, number,
   app). Check the link and service work on mobile before launch.
8. **Rehearse the correction path**: who pulls the post, and how fast.

## Arabic and audience

- Ask the entity which languages it wants (5bf). Where Arabic is one,
  it leads: official copy is written in Modern Standard Arabic and
  reviewed by an Arabic editor, and English follows. The English is
  not a literal translation; see the copywriter sector file.
- The audience is the whole resident base: Emiratis, long-term Arabic speakers,
  and large Asian and Western communities. Service campaigns often need Urdu,
  Hindi, Malayalam, Tagalog or Bangla versions; ask the entity for its language
  list and test each language by the attested-usage method (two blind reads, a
  back-translation, two dated public sources per phrase) [judgment].
- Older and lower-literacy audiences: voice, symbols and short
  steps beat text. Ask the client to test in a place they use (we run no user
  test).
- Gender and dress in imagery follow national custom; avoid
  stereotype. See the cultural review checklist.

## What goes wrong

- Creative that edits or recolours the entity's identity. Detect by
  overlaying the logo against the master file.
- A "celebrating the nation" retail promotion; stop.
- A leader's face as a hook or in a smart mock-up; stop and escalate.
- Pity framing of People of Determination; ask who was consulted.
- Slang or a meme format that the entity head would not say aloud.
- The deadline missed because one approver was never listed.
- Statistics quoted with no source or date; ask the client for the
  source and date and print both.

## Rules to check

compliance `ip-and-likeness-more.md` (flag, emblem, leaders,
National Day), `media-content-standards.md`,
`people-consent-in-media.md` (people of determination, minors),
`ai-generated-content.md` (leaders and national symbols),
`electronic-marketing.md` (SMS and consent). Pointers on the sector
in industry-playbooks: none exists for government; use
`choosing-a-playbook.md`.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Hand-offs

- copywriter `frameworks/sector-government.md`: bilingual
  service and awareness copy, official terms.
- graphic-designer `frameworks/sector-government.md`:
  identity use, forms, accessibility.
- arabic-editor: reviews every official line before sign-off.
- compliance: symbol, leader and likeness checks.
- account-manager: the approval chain and its dates.

## What the sources add, read 14 Dec 2026

- The UAE emblem is not for commercial use or advertisements without
  permission, and the flag's specification and use are set by Cabinet
  resolution [S27][S28]. Advertising must observe the flag and emblem
  rules and sector approvals [S29].
- Approval is required for smart depictions of national symbols and public
  figures [S30]; the rule in this file that the agency never makes a
  custom portrait or smart likeness of a leader follows from it.
- National media content standards apply to government advertising
  [S31]; the advertiser permit applies to paid social posts by people
  and creators, with exemptions [S50][S56].
- The Warm Winter campaign's figures are the organisers' own and
  self-reported [S65].

## Choosing

- Entity identity first, device second: fits any federal or local
  client. Near alternative, a campaign device that overrides the
  identity: why not, the guidelines forbid it.
- Trusted creator and a countable live act: fits a behaviour or giving
  campaign. Not a regulation notice; use plain, accessible copy and
  the official wording.
- Slogan-led plain notice: fits a deadline or a service change.
- Humour: fits a gentle citizen-and-helper character on a low-risk
  topic; not on enforcement, health or loss.
- Long approval chain: fits a Ramadan or National Day date; lock the
  content early and add a lap per approver.

## More traps

- Using the emblem or a leader's image as decoration.
- A "before and after" frame for people of determination.
- A timeline built forward from the brief, not backward from air date.
