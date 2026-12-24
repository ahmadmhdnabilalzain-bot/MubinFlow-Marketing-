# Automation controls: AI Max, Performance Max and what each can be told

Verified: 2026-12-10

Use to decide, for one client, which Google automation to switch on, which
to switch off and which to constrain. Do not use it to choose bid
strategies ([bidding](bidding.md)) or to build keyword lists
([match types](match-negatives.md)).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting. Rules on claims and labels live in the
[compliance pack](../../compliance/SKILL.md); this file only says which
control carries the risk.

## What changed in 2026

- AI Max for Search: the page read on 2026-12-14 carries no beta
  label; any Google credits stay [unverified]: see performance-lead
  frameworks/platform-rep-advice.md. From September 2026 campaigns using
  automatically created assets or the campaign-level broad match setting
  upgrade to AI Max automatically; Dynamic Search Ads follow from
  February 2027, and new DSA campaigns can no longer be created from the
  September date [S115]. The pack's old "DSA only on large sites" advice
  is retired: build new automation as AI Max, not DSA.
- AI Max works on Search campaigns only, not on Shopping, display or
  video [S117]. AI Max for Shopping is a separate product [S121].
- Google says AI Max is not effective in a campaign limited by budget and
  shows an alert when that is the case [S116].
- The campaign-level language setting is removed from Search and AI Max
  from late September 2026: matching follows the language of the ads
  [S120]. Language is now controlled by ad and page language, not a
  setting ([structure](structure.md)).

## The controls, one by one

For each: what it does, its default, the control, and the Gulf risk.

- Search term matching. Expands your keywords with broad match, asset
  and landing-page matching, and keywordless matching. On when AI Max is
  on; switch off per ad group [S116]. Risk: queries in Arabic script,
  Arabizi (Arabic in Latin letters) and brand-name misspellings arrive
  without a keyword to negate. Control: negatives, brand exclusions, and
  the search terms report with its AI Max match-type and source columns
  [S116].
- Text customisation (once "automatically created assets"). Generates
  headlines and descriptions from your ads, page text and assets
  [S116]. On by default with AI Max; campaign level [S116]. Risk: Arabic
  register and dialect drift, a brand name transliterated differently,
  or a claim phrased more strongly than the client approved. Control:
  text guidelines (term exclusions, messaging restrictions) [S116], and
  the generated-asset list, where assets can be removed [S116].
- Final URL expansion (FUE). Sends traffic to the page Google predicts
  will convert; needs text customisation on; off if text customisation
  is turned off [S116]. On by default [S116]. Pinned RSA assets are not
  respected once it is on [S116]. Risk: a regulated claim or mandatory
  line that was pinned disappears; a visitor lands on a page in the other
  language or on an unapproved offer page. Control: URL exclusions
  (campaign), URL inclusions (ad group) [S116], and text disclaimers.
- Text disclaimers. Required text that always appears, even with FUE;
  announced in April 2026 as rolling out over the following weeks [S121].
  Check the setting exists in the account before relying on it
  [judgment].
- Brand controls. Brand inclusions at campaign and ad-group level; brand
  exclusions at campaign level [S116]. Use exclusions to keep the ads away
  from named brands, and inclusions to keep the client's own brand terms
  in the brand campaign ([brand bidding](brand-bidding.md)).
- Locations of interest. Reaches people by the place they are interested
  in, even in keywordless matches; ad-group level [S116]. Risk: a
  presence-only service area (Daleel Home Care) is not enforced by
  interest. Keep presence targeting and add the other emirates as
  negatives by location, not by hope.
- AI Brief. Plain-language guidance in three parts: messaging, matching
  and audience guidelines, with previews of sample assets and searches;
  existing text guidelines move into it [S121]. It was a closed beta in
  English at launch and in September 2026 reached Dutch, French, German,
  Italian, Japanese, Portuguese and Spanish [S122]. Arabic is in neither
  list, so for an Arabic campaign do not plan on AI Brief; use text
  guidelines and negatives. Re-check each quarter [judgment].
- Tracking templates. AI Max builds landing-page URLs on the fly. A
  template with a static URL or an unusual `{lpurl}` pattern can send
  visitors to a 404; test one expanded URL before switching on [S116].

## Defaults the client must see before launch

Write these four lines in every `campaign-build` that uses AI Max:
search term matching on or off, text customisation on or off, FUE on or
off, and the text guidelines or brief, each with the owner who approved
it. Done when the build can be read without opening the account.

## Decide per client: switch on, constrain or leave off

1. Is there a regulated claim, a mandatory line or a prohibited word (a
   clinic, a finance product, a guaranteed-outcome claim)? Then text
   customisation and FUE stay off until the client's sign-off covers
   generated copy; the alternative is FUE off with text disclaimers on
   [judgment].
2. Is the account's Arabic and English split clean (separate campaigns,
   ads and pages by language)? If not, fix that first: language is now
   decided by ad language [S120].
3. Is the campaign budget-limited or under 30 conversions a month? Then
   do not switch AI Max on; it needs room to widen [S116] [judgment].
4. Does the client have brand names or product names others misspell or
   transliterate? Keep search term matching on only with a negative list
   and a weekly search-terms review for the first four weeks
   [judgment].
5. Otherwise: switch all three features on in one experiment, not
   across the whole campaign, and judge it by the test in
   [AI Max playbook](../playbooks/ai-max-and-search-automation.md).

## Performance Max controls

- Negatives: campaign and account level negative keywords apply to Search
  and Shopping inventory only, not to other channels [S124].
- Exclusions: age, gender and, in beta for some advertisers
  [unverified], household income; for a strict or regulatory
  requirement, also exclude "Unknown" [S125]. Your-data exclusions
  remove remarketing lists [S125].
- Brand exclusions, search themes and final URL expansion: see
  [PMax playbook](../playbooks/pmax-shopping.md).
- Language: PMax language settings no longer apply on Google Search but
  still guide YouTube, display, Discover and Gmail [S120].

## Paid placements in AI answers

- Ads in Google AI Mode: Conversational Discovery ads and Highlighted
  Answers are tests, labelled Sponsored, with an independent AI explainer
  beside the ad [S123]. They are reached through AI Max and Performance
  Max set-up, not a separate buy [S123]. See
  `ai-search/paid-in-answers.md` through the
  [ai-search pack](../../ai-search/SKILL.md) for the cross-platform
  picture; do not plan spend on them before a client account is offered
  entry [judgment]. Ads inside AI answers are in ai-search
  paid-in-answers.md.

## Worked mini-example: Sahaab Skin Clinic

The clinic's injectables page carries a line the medical director must
see unchanged. Text customisation and FUE would drop a pinned line [S116].
Decision: AI Max with search term matching on, text customisation off,
FUE off, brand exclusions on; revisit when text disclaimers are confirmed
in the account and Dr Reem approves generated copy.
