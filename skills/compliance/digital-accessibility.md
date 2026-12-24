# Digital accessibility: the UAE rule and the standard

Verified: 2026-12-10

Use before building or reviewing a website, landing page, app screen,
email, video or ad that real people must be able to use, and when a
client asks "are we required to be accessible?". It records what binds
whom, which standard websites are measured against, and what a
marketing agency can claim.

## What binds whom

- The federal National Policy for Digital Accessibility, issued by the
  Telecommunications and Digital Government Regulatory Authority (TDRA)
  in March 2024, applies to federal ministries, authorities and
  institutions, and to the semi-government entities, contractors and
  service providers that build or run their digital services (Art 3).
  Local government and private-sector entities are "encouraged" to
  comply [S154].
- Minimum standard for public service websites: WCAG 2.1 level AA,
  W3C best practice, the mobile guidelines, and use across common
  browsers and devices (Art 10, Annex 1) [S154].
- Each federal entity appoints a Digital Accessibility Officer (Art 6)
  and publishes an accessibility statement on its sites and apps
  (Art 12) [S154].
- The people it names: people of determination with a permanent or
  temporary impairment, and senior citizens, defined as aged 60 or over
  (Art 1) [S154]. Use "people of determination" in UAE copy about
  disability. [judgment]
- The UAE Government portal states WCAG 2.1 and 2.2 level AA as its
  minimum [S155]. The national design system targets WCAG 2.2 AA [S154].

## What was not found

- Federal Law 29 of 2006 on the rights of people with disabilities is
  the older rights framework. Its text could not be opened here
  (the legislation page did not load) [unverified]. Vendor pages say
  it requires WCAG; none quoted an article. Do not tell a client it
  does.
- No UAE rule that fixes a WCAG level for a private-sector site was found in the
  policy or on the government pages read. State that, and that the policy only
  encourages the private sector [S154]. This is the position at the date above;
  a Dubai or sector rule may exist. Ask the client for their regulator's
  or lawyer's written answer. [judgment]
- A client that is a federal entity, or a contractor to one, is bound by
  contract and policy. Ask for the entity's accessibility statement and
  its Digital Accessibility Officer before scoping. [judgment]

## The standard to build and audit against

- WCAG is the W3C standard the policy names. WCAG 2.2 (5 October 2023)
  contains every success criterion of 2.1 except 4.1.1 Parsing and adds
  nine, so a site meeting 2.2 AA also meets the policy's 2.1 AA
  [S154][S162]. Build and test to WCAG 2.2 AA. [judgment]
- Report conformance by criterion and page, never as "WCAG compliant" or
  "certified accessible". Say what was tested, how, and by whom.
  [judgment]

## Marketing consequences, by criterion [S162]

- Contrast: text 4.5:1, large text 3:1 (1.4.3, AA). Check brand colours
  on photo and gradient backgrounds, and white text on a yellow or
  light-teal button.
- Captions for all prerecorded video with sound (1.2.2, A) and audio
  description for prerecorded video (1.2.5, AA). Arabic and English
  captions are separate tracks; open captions burnt into a reel do not
  count for a web video player. [judgment]
- Images of text are barred where real text can do the job (1.4.5, AA).
  Arabic headlines baked into a banner need the text in the alt text
  and, on a web page, as live text.
- Moving content that starts by itself and lasts over five seconds needs
  a pause, stop or hide control (2.2.2, A): hero carousels, looping
  video backgrounds, animated tickers.
- Animation triggered by interaction can be switched off (2.3.3) at level
  AAA only. Honour `prefers-reduced-motion` anyway as a build rule.
  [judgment]
- Pointer targets (2.5.8, AA, new in 2.2): the standard asks 24 by 24 CSS
  pixels, on close buttons on consent banners, tags, chips and carousel
  dots. Ours on a phone is 44 by 44, 48 for the main action.
- Language: set the page language and mark passages in the other
  language (3.1.1 A, 3.1.2 AA). On a bilingual page, set `lang` and
  `dir` per block so screen readers switch voice.
- Reading order must follow meaning in right-to-left layouts (1.3.2).
- Forms: labels, errors in text, no colour-only cues; this includes
  the cookie banner and the WhatsApp or lead form.

## Method for an audit [judgment]

1. Automated scan of every template: done when the template list and the
   tool's version are recorded.
2. Keyboard-only pass: every control reachable, focus visible, no trap.
3. Accessibility-tree walk in Arabic and English in Chromium, by
   keyboard only: every control named, reachable and operable, focus
   visible, task completed. Done when the date, the browser and the
   result are recorded. It is not a person using a screen reader.
4. Arabic alt text, captions and error messages go through the Arabic
   gate (4me), with the attested-usage check
   (`../gulf-reader/frameworks/attested-usage.md`) as one input.
5. Write the findings by criterion, severity and owner. Fix blockers
   (no keyboard access, missing form labels, no captions) before launch.

## Claims and escalation

- Never write "fully accessible", "WCAG compliant" or "meets UAE law"
  in copy or a proposal. Offer an accessibility statement that lists
  the standard targeted, the date tested and a contact. A federal
  entity must publish one [S154]; for others it is good practice.
  [judgment]
- Escalate to the account manager when a client asks for a legal
  opinion on accessibility duties, or when a public-sector contract
  names a conformance level.

## Choosing

Choose the depth by who the client is and what is built.
- Federal entity or its contractor: the policy binds; build and test to
  WCAG 2.2 AA, ask for the Digital Accessibility Officer and statement
  before scoping [S154][S162].
- Private brand, no rule found: still build to 2.2 AA where it costs
  little (contrast, captions, labels, language, target size); report
  by criterion, never as compliance [judgment].
- One landing page or email: scan, keyboard pass, contrast and alt
  text; no audit programme needed.
- Bilingual site with video and forms: full method, with `lang`, `dir`,
  caption tracks and reading order in right-to-left [S162].
- Motion-heavy campaign page: pause control for anything over five
  seconds (2.2.2), and `prefers-reduced-motion` as a build rule.

Traps
- Burnt-in captions on a web player, or Arabic text only in an image.
- Reading "encouraged" for private firms as "no need to test": the
  site is still used by people with impairments [judgment].
- Quoting Federal Law 29 of 2006 as requiring WCAG: no article was
  found [unverified].

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
