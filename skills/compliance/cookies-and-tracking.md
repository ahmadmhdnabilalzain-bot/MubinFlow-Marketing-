# Cookies, pixels and tracking consent

Verified: 2026-12-14

Read this before installing, changing or auditing any tag, pixel,
server-side container, conversion API feed or consent banner. Lead
data and consent records are in `data-protection.md`.

## 1. What the UAE law actually says

Honest summary first: I found no UAE rule that mentions cookies by
name outside the DIFC. Do not tell a client "the UAE has a cookie law"
or "the UAE has no cookie rules". Say what is below.

Client wording [judgment]: "We found no UAE-wide rule that names
cookies. The federal data law still requires a valid basis and clear
consent for personal data, so we build one consent banner to the
stricter DIFC standard. It costs a little conversion on consented
tracking and removes the risk of re-doing the setup if a cookie rule
arrives. A request about visitors from another country is out of
scope and goes to the account manager."
Say it plainly; do not describe it as legal advice.

Onshore UAE (PDPL, Federal Decree-Law 45 of 2021):
- No cookie-specific article in the text. [S21]
- The definition of personal data lists the "electronic identifier"
  and geographical location. A cookie ID, advertising ID or device ID
  that singles out a person is therefore personal data
  [S21][judgment]; the Data Office has not issued guidance I could
  find to say otherwise.
- Processing personal data needs consent unless a listed exception
  applies (Art 4), and there is no general legitimate-interests basis.
  [S21][S29] Analytics and advertising tags have no listed exception
  that fits. Reading: consent is the only safe basis for them
  [judgment].
- Valid consent: provable, clear, simple, unambiguous, easy to
  withdraw (Art 6), given by "a clear positive statement or action"
  (Art 1). [S21] A banner that loads tags on arrival, or treats
  scrolling as agreement, fails that wording [judgment].
- The executive regulations, which may add detail, were unpublished at
  2026-11-25. [S29] Recheck before every client audit.

DIFC (Data Protection Regulations, Regulation 9): the only primary
text I found that names these tools. [S24]
- "Behavioural advertising" includes use of cookies for personalisation,
  analytics or advertising profile development, and pixel tracking,
  in-app tracking and cross-app tracking for targeted marketing
  (Reg 9.1.1). [S24]
- Notice at the time of collection, concise and in plain language
  (9.2.1); an opportunity to refuse or opt out the first time data is
  collected (9.2.2). [S24]
- Privacy settings default to the minimum data needed; the choice
  buttons must be colour-neutral and must not push either option
  (9.2.3(a)); explain the choices; keep a link or dashboard to change
  them later (9.2.3(b)-(c)). [S24]
- Consent: a clear affirmative act; an unticked box or equivalent
  method; wording that states the reasons and purposes; a link to the
  privacy notice including how to withdraw (9.3.1-9.3.2). Pre-ticked
  boxes, silence and inactivity are not acceptable (9.3.3). [S24]
- This regulation binds DIFC controllers. For a client outside the DIFC
  it is the nearest official statement of good practice, not law
  [judgment].

ADGM: I opened the Office of Data Protection guidance index and Part 2
only; neither addresses cookies. [S27][S26] I found no ADGM cookie
rule. Apply the ADGM consent standard (clear affirmative act) as a
floor and flag the gap. [unverified]

Enforcement: no visible onshore enforcement as of 2026-11-25. [S29]
That is not a reason to skip consent: tags that fire without consent
are also a platform-policy risk (section 4).

## 2. Which standard to build to

Decide once per client, in the tracking plan, and write it down.

Rule 1. Find the visitors. Pull 90 days of country data. A share of
visitors from outside the UAE is out of scope: say so in one line and
pass it to the account manager. [judgment]

Rule 2. Pick the banner standard:
- Client in DIFC: opt-in for analytics and advertising tags, built to
  Regulation 9. [S24]
- Client onshore or in another free zone, UAE-only audience: opt-in
  for advertising and analytics tags, as the PDPL consent definition
  needs [S21][judgment]. Strictly necessary storage (basket, login,
  security, the consent record itself) needs no consent
  [judgment].
- Google ads measurement and personalisation: send the consent mode v2
  signals for every visitor, from the one banner (section 4). [S30]

Rule 3. One banner for everyone beats geo-switching unless the client
has the engineering to test the switch. A geo-switch that fails open
(no consent asked in the wrong country) is the common failure
[judgment]. If you do geo-switch, default to the strict banner when the
country lookup fails.

When the standard move is wrong: a pure opt-in banner on a UAE-only
lead-gen site can cut measured conversions sharply. Do not fix this by
weakening the banner or hiding the reject button. Fix it by improving
the banner (section 5), using modelled conversions where the platform
supports consent mode, and measuring on first-party form data that the
person submitted knowingly [judgment].

## 3. Pixels, conversion APIs and server-side tagging

- Server-side tagging changes where data is sent from, not whether
  consent is needed. The person's data still goes to the ad platform
  [judgment]. Gate the server container on the same consent state.
- Hashed email or phone sent to a conversion API is pseudonymised, not
  anonymised: the PDPL separates the two terms, and pseudonymised data
  stays personal data. [S21][judgment]
- Send the consent state with each event; drop it if consent is
  denied. Read 2026-12-14: Meta's pixel takes `fbq('consent',
  'revoke')` before `init`, on every page, and `'grant'` after
  agreement [S19919] (2023, written for the EU). TikTok's pixel has
  hold (queues, sends none), grant and revoke; revoke stops later
  collection and deletes earlier data tied to that person's consented
  visits [S19918] (November 2026). Neither names a UAE rule.
- The PDPL treats sending to a platform abroad as cross-border
  processing. Record each platform as a recipient and country
  (data-protection file, section 5). [S21]
- Event names are data. Never put sensitive facts in event names,
  URLs or custom parameters: treatment, condition or religion-linked
  terms. [S21][judgment] Use the measurement pack's generic event
  names, such as `generate_lead`.
- Form fields: do not pass free-text form content to any tag.
  Strip query strings that carry names or emails before they reach the
  tag manager. [judgment]
- Session replay and heatmaps (Microsoft Clarity, read 2026-12-10):
  Clarity has a consent mode that sets cookies only after valid
  consent [S146]. The page names no UAE rule. For a UAE client apply the UAE
  consent
  test above and the masking and retention rules in cro-specialist
  `frameworks/session-replay-and-privacy.md` (and its source S85 for
  the Clarity signal). Never record form fields
  on a health, finance or children's page. [judgment]

## 4. Consent Mode v2

- Consent for ad personalisation and measurement is collected once and
  the signals are shared with Google. [S30]
- Consent mode v2 added two parameters: `ad_user_data` (sending user
  data to Google for advertising) and `ad_personalization`
  (personalised advertising). [S30]
- If you use a Google-certified consent management platform, enable
  consent mode in its settings; with your own banner, implement
  consent mode v2. [S30]
- Blocking Google tags until the user interacts means Google cannot
  verify consent choices and data may be lost. [S30]
- Using consent mode for everyone is useful [S30]: it gives one consent record
  and
  one banner, and models conversions when consent is denied
  [judgment].
- Failure mode: the banner records consent but the tags never read it.
  Test by denying consent and checking that no `ad_storage` cookies
  appear in the browser and the tag's consent state shows denied.
  Repeat after every container publish. [judgment]

Settings read today from Google's developer page [S14211]:
- Consent mode can be implemented in a basic or an advanced way; the
  page says to pick the method and the defaults by your company's
  guidelines. The two parameters added in November 2023 are
  `ad_user_data` and `ad_personalization`.
- Set the default consent state on every page, before any other
  commands; a banner that loads asynchronously may run after the Google
  tags, so give `wait_for_update` a millisecond value to hold data
  until the banner has answered.
- Scope the defaults to the regions where a banner shows; the page
  says this keeps measurement where no banner applies. For a UAE
  client with one banner for all visitors, set the deny default for
  all regions [judgment].
- With Tag Manager and your own banner, load the banner through the
  container and use Tag Manager's own consent APIs; update consent as
  soon as the user chooses, on the page where the choice is made,
  before any page transition; persist the choice and call update on
  later pages, since the mode does not store it.
- Trap: a gtag consent command queued after the first event. Order
  the default command first on the page.

## Choosing: basic or advanced consent mode, and the banner

- Basic (tags do not load until consent): fits a client whose lawyer
  wants no Google request before a yes, and a low-traffic site that
  can live without modelled conversions. This is the safe default
  until the client's lawyer says otherwise [judgment].
- Advanced (tags load, send cookieless pings when denied): fits a
  high-traffic site that needs modelled conversions and whose
  lawyer has accepted the pings in writing [judgment].
- One global banner: fits a UAE-first site with some foreign
  visitors; geo-switching fits a client with two audiences and
  engineering to test the switch.
- Server-side tagging: fits a client that must control what leaves
  the browser; it does not replace consent (see section 3).

## 5. Banner design: decision rules

Build to these, which satisfy DIFC Regulation 9 and the PDPL wording
without further conflict [S24][S21][judgment]:

1. Reject and accept have equal size, colour and position. The DIFC
   text requires colour-neutral choices. [S24]
2. No pre-ticked boxes; no consent by scrolling or continued use.
   [S24][S21]
3. Categories at first layer: necessary (fixed on), analytics,
   advertising. Each off by default. [S24]
4. First layer states purposes in plain words in Arabic and English on
   bilingual sites, with the same visual weight for each language.
5. One link to the privacy notice and one to change the choice later.
   A persistent footer link or icon opens settings. [S24]
6. Withdrawal is one action, as easy as the accept. [S21][S23]
7. Store: choice, time, banner text version, country. This is your
   proof. [S21] Art 6(1)(a)
8. Re-ask when purposes or vendors change, and at least every 12
   months [judgment]. DIFC requires an ongoing check that the person
   would still expect the processing and treats no reply as
   withdrawal. [S23]

If acceptance on a UAE site is low, check in order: (a) banner
covering the main call to action on mobile; (b) text only in English
on an Arabic-heavy audience; (c) purpose text vague; (d) reject button
hidden, which invites complaints. Fix (a) to (c) first [judgment].

## 6. Retention

- PDPL Art 5(7): do not keep personal data after its purpose ends,
  unless anonymised. [S21]
- No number is given. Working defaults [judgment]: advertising and
  analytics cookies at most 13 months; analytics event data 14 months
  or the platform minimum; marketing audiences refreshed from the
  consented list monthly, with removals applied within 24 hours of a
  withdrawal.
- Check platform retention settings: many default to the maximum
  rather than the minimum. [unverified]
- Keep the consent log longer than the cookie, since it is your
  evidence. Set the period with the client; DIFC says the controller
  must show it manages recording and withdrawal of consent (Art
  12(9)). [S23]

## 7. Children

- I read the full PDPL text and searched the DIFC law text: neither
  contains a child-specific article or age threshold. [S21][S23]
- Federal Decree-Law No. 26 of 2025 on child digital safety bars
  collecting or using under-13 personal data unless strict conditions
  are met [S200]. Detail: [children's data](children-data.md).
- Rule [judgment]: do not set tracking pixels on sites or pages
  aimed at under-18s, do not build retargeting or lookalike audiences
  from under-18s, and exclude under-18s from interest targeting where
  the platform allows. If the client sells to families (a toy shop, a
  school), hold the item and ask the client in writing before any tracking plan.

## 8. Audit order when tracking is "broken" or "risky"

1. Open the site in a clean browser. List cookies set before any click.
   Anything beyond necessary is a finding.
2. Deny consent; reload. Confirm ad and analytics tags do not fire.
3. Accept; confirm they fire once and carry the consent state.
4. Search the tag container for custom events and parameters holding
   sensitive words, form text or email in the URL.
5. List every vendor and country. Compare with the privacy notice.
6. Check the privacy notice names cookies, purposes, retention, vendors
   and the withdrawal route. [S24][S21]
7. Write findings for the client's decision-maker. Do not change live
   tags on a client site without written approval.

## 9. Worked mini-examples (fictional clients)

Rimal Roastery (Shopify, UAE-wide): audience pulled for 90 days shows
the sessions are UAE visitors. Install a certified consent platform
with consent mode v2, one banner, equal-weight buttons. [S30][judgment] Expect
modelled conversions to
fill part of the gap in Meta and Google reports; do not compare week
on week across the banner launch.

Sahaab Clinic (WordPress, mainland Dubai): the booking form page title
is "Pigmentation consultation". The pixel sends page title as an
event parameter. Reasoning: the title reveals a health interest tied
to a person, so it is sensitive data. [S21] Change the parameter to a
generic `booking_confirmed` event, remove title and URL from the payload, and
tell Faisal and Dr Reem. Stop and ask on whether retargeting on
treatment pages is acceptable at all. [judgment]

Daleel Home Care (Abu Dhabi, calls not tracked): call tracking
numbers capture a caller's number. That is personal data; add a short
spoken or printed notice and record the purpose. [S21][judgment]

## 10. Hold the item and ask the client in writing

- The client is in DIFC, ADGM or another free zone and you cannot
  confirm which regime applies.
- A tag, event or audience touches health, biometric, religious or
  children's data.
- A client wants to run tags before consent "for performance".
- A visitor or regulator complains about tracking.
- The platform or consent tool is changing how consent signals work.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
