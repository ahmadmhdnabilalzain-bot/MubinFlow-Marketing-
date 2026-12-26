# Platform ad policies: Meta (Facebook, Instagram, WhatsApp)

Verified: 2026-12-06

Google Ads, Merchant Center and YouTube are in
`platform-ad-policies-meta-google-more.md`. TikTok, Snapchat and
LinkedIn are in their own file.

Method note: pages were opened on 2026-12-06 on the platforms' own
sites. Meta's Transparency Centre shows several dated versions of one
policy; the newest version governs. Policies change often: re-open
the page named in the source before any campaign in a restricted
category. Anything not opened is tagged [unverified].

## 1. How Meta's rules are layered

- Layer 1, Meta Advertising Standards: unacceptable content,
  prohibited commercial practices, restricted goods and services,
  objectionable content [S91].
- Layer 2, Community Standards: ads must also follow these [S91].
- Layer 3, local law: the locally illegal products and services rule
  lets Meta remove ads reported as unlawful by a government, court or
  member of the public, and Meta may remove them globally [S91].
- Layer 4, products: WhatsApp Business messaging policy, branded
  content policy, commerce rules (sections 8 to 10).

Rule: an ad can pass Meta and still be unlawful in the UAE. Meta
approval is never evidence of legal clearance. Run the UAE legal
files of this pack first, then this file.

## 2. Prohibited versus restricted

- Prohibited: no ad may run, whatever the licence. Examples: tobacco,
  nicotine, vapes and e-cigarettes, including heated tobacco and
  "wellness" vapes [S91].
- Prohibited in financial services: payday loans, short-term loans of
  90 days or less, binary options, contracts for difference, initial
  coin offerings, penny auctions [S93].
- Restricted: ads may run only with conditions: age targeting,
  country targeting, licence, or written authorisation from Meta.
  Examples: alcohol, gambling, drugs, crypto, financial products,
  health and weight loss [S91].
- The index lists restricted goods: alcohol, dating, hazardous goods,
  health and wellness, tobacco, weapons, drugs and pharmaceuticals,
  addiction treatment, financial services, crypto, gambling [S91].

Decision rule: when a product sits near a prohibited line (a "vape
alternative", a "stop-smoking" product), assume prohibited until a
named exception on the page covers it. Only WHO- or FDA-approved
nicotine cessation products have an exception, and only for people 18
or older [S91]. Escalate (stop rules).

## 3. Restricted categories that matter in the UAE

### Alcohol
- Meta's alcohol page lists the UAE among the places where alcohol
  ads are not allowed [S91]. Treat as UAE-specific: do not boost venue,
  brand, event or "alcohol-free evening" posts that show alcohol.
- Alcohol ads may never target under-18s anywhere [S91].
- Failure mode: a hotel promotes a brunch whose image shows wine.
  Ad disapproved; repeated hits risk the ad account.
- Non-alcoholic products that do not depict alcohol or drinking are
  allowed [S91]. A 0% drink shown in a cocktail glass with a brand
  of spirits on the bar is a judgment call: [judgment] cut the bar.

### Gambling and games
- Online gambling and gaming ads need Meta authorisation through
  the Authorizations and Verifications tab, with proof the activity
  is licensed or lawful in the target territory [S92].
- The page lists 19 unsupported markets (it does not name the UAE in
  what was read) [S92]. Gambling is heavily restricted under UAE law,
  so a missing UAE listing is not permission. [judgment]
- No gambling targeting to under-18s [S92].
- Stop rule: any gambling, lottery, raffle with paid entry or "prediction"
  product aimed at UAE residents is left out and the client is asked in writing.

### Health, weight loss, cosmetic procedures
- Dietary, health and weight-loss products and services, and
  cosmetic products, procedures or surgeries, must target 18 or
  older [S95].
- Exempt from the age rule: general wellbeing, general foods,
  non-permanent cosmetics, teeth whitening [S95].
- Banned: belittling appearance or body parts; close-ups of pinched
  body fat; weight-loss results claimed from wearables alone;
  permanent skin whitening; cure claims for diabetes, cancer, HIV;
  clickbait promises of a specific result in a set time [S95].
- Weight-loss ads showing before-and-after must state the time
  needed to see results [S95].
- Prescription drugs: advertisers need LegitScript certification or
  Meta review, and the page lists only a few eligible countries; the
  UAE is not named [S91]. In the UAE, do not advertise prescription medicines on
  Meta.
- OTC medicines: local law and approvals apply and 18+ targeting
  [S91].

### Financial products and services
- Meta wants identity confirmed; where a regulator requires
  authorisation, show it. Meta may review it [S93].
- Credit card, loan and insurance ads must target 18 or older [S93].
- Newest version seen is dated 2026-10-29; it names no UAE rule for
  general financial products [S93].
- The page says licensing depends on the country targeted but does
  not list countries for ordinary products [S93].
- Tharwa Advisory (bookkeeping, VAT, corporate tax) is not a
  financial product advertiser. [judgment] If Hessa adds investment
  or loan introductions, hold the item and ask the client in writing.

### Crypto and virtual assets
- Exchanges, trading platforms, lending, wallets with swap or
  staking, and investment solicitation need written permission
  from Meta plus a recognised licence [S94].
- UAE licences Meta accepts: ADGM FSRA licence; Central Bank of the
  UAE stored value facility licence covering virtual assets; DFSA
  licence for investment tokens; VARA full market product licence
  for exchange services [S94].
- No permission needed for education, events, news, NFTs and
  storage-only wallets, if they offer no trading service [S94].
- Under-18 targeting never; the UAE legal test for the promotion is
  in the financial and virtual-asset file of this pack.

## 4. Special Ad Categories and the UAE

- Categories in the API: housing, employment, financial products and
  services, issues elections politics, or none [S96].
- Targeting limits (age fixed 18 to 65+, no gender, no lookalikes,
  no detailed-targeting exclusions, wide radius) apply in listed
  regions, not the UAE [S96].
- Declaration is not mandatory worldwide: advertisers outside those
  regions that do not reach them can choose NONE or opt in [S96].
- The API field `special_ad_categories` must still be present on
  every campaign creation request [S96].
- For a UAE advertiser targeting only the UAE, the restrictions do
  not bite; the compliance risk is mis-declaring. If any listed
  region is in the audience, that is outside UAE scope and goes to
  the account manager. Mismatch can lead to disapproval.
- The region list moves; re-check [S96] before each launch.
- Social issues, elections or politics ads: authorisation and a
  verified "Paid for by" disclaimer are required in designated
  countries; the list is on a Help Centre page and the UAE was not
  named on the policy page [S91]. The Help Centre list was not
  opened [unverified]. UAE political advertising is also a legal
  matter: hold the item and ask the client in writing.

## 5. Personal-attributes rule

- Ads may not assert or imply that the viewer has a personal
  attribute, or ask about one. Attributes include race, religion,
  age, sexual orientation, gender identity, disability, health,
  financial vulnerability, union membership, criminal record [S91].
- Allowed: describing the product, not the viewer. "Date Christian
  singles" passes; "Are you Christian?" fails [S91].
- You may reference nationality or place of residence, make passing
  reference to age groups, and use "you" without tying it to an
  attribute [S91].
- Checks for copy: no "Struggling with acne?", "Overweight?",
  "Are you in debt?", "Tired of your hair loss?" openers. Rewrite to
  a product statement: "Clinic-led acne programmes".
- Worked example, Sahaab Skin Clinic. Draft: "Your pigmentation
  ends here". Fails: implies the viewer has a condition, and
  promises a result. Rewrite: "Pigmentation consultations with Dr
  Reem, Jumeirah" with the claim reviewed by Dr Reem and the
  regulator-approval step in the healthcare file done first.

## 6. Before-and-after images

- Meta's current health page lets cosmetic procedures show
  before-and-after and Botox-type treatments show close-ups with
  realistic results, with 18+ targeting [S95].
- Meta's page does not carry the older ban on side-by-side
  weight-loss and wrinkle comparisons in its current version [S95].
- UAE healthcare rules are stricter than Meta's: regulator approval
  and limits on outcome imagery apply (see the healthcare file).
  Meta allowing an image does not make it lawful. Apply the stricter.
- Rule: pass the stricter of Meta, regulator and doctor sign-off.
- Other risky formats (mock-ups, fake chats, review cards, timers, AI
  people): [format screen](platform-ad-policies-meta-formats.md).

## 7. Under-18s

- Teens can be reached by age and location only; gender and
  interest targeting were removed, and past engagement is not used
  [S97]. The announcement is dated 2023-01-10 and the page gives no
  year for its February start [S97]. Treat as current but re-check.
- Alcohol, financial products and weight-loss ads are barred for
  under-18s, and in some countries for older users [S97].
- Rule: when a client asks to "reach students", set minimum age 18
  for every restricted category and confirm no campaign allows 13
  to 17 by default. Check the ad set age field, not the brief.

## 8. Branded content and the paid partnership label

- Opened: Meta's Marketing API guide defines branded content as
  content that features or is influenced by a brand partner for an
  exchange of value, and says tag the partner and follow the
  Branded Content Policy [S96].
- Not opened: the Transparency Centre branded content page (404 on
  the paths tried). From search snippets of Meta help pages, the
  label is required for gifted products and affiliate posts, the
  brand approves the tag, and labelled posts are reviewed against
  the policy [unverified].
- Rule: any creator post for Rimal Roastery where Layla gives free
  beans, a fee or a commission is branded content. Use the paid
  partnership tag, brief the creator in writing, and keep the label
  on when boosting. Whether a label alone satisfies UAE permit and
  disclosure law is a legal question in the advertiser permit file.
- Failure mode: the creator removes the label after approval.
  Check live posts weekly.

## 9. Advertiser verification and "paid for by"

- "Paid for by" applies to social issue, election and political
  ads; ads without it are disapproved at review [S91].
- Meta asks business identity confirmation for financial products
  [S93] and written authorisation for gambling, crypto and
  prescription drugs [S92][S94][S91].
- Whether UAE advertisers must complete Meta business verification
  for ordinary commercial ads was not confirmed [unverified].
  [judgment] Complete business verification early for every client;
  it avoids lockouts when a restriction is triggered.
- Worked example, Daleel Home Care: no category triggers; verify
  the business, keep the ad account owned by the company, not an
  employee.

## 10. WhatsApp Business messaging policy

- Opt-in is mandatory: contact people only if they gave their
  number or username and opted in. Opt-in is specific to the kind
  of contact; best practice is separate opt-in per message
  category. Opt-out requests must be honoured [S98].
- Restricted goods and services include firearms, tobacco,
  prescription and recreational drugs, adult products, dating,
  multi-level marketing, payday loans, debt collection, bail
  bonds [S98].
- Regulated verticals (online gambling, OTC drugs, alcohol) are
  allowed only on the Business Platform in listed countries, never
  to under-18s, and need licences [S98].
- Outside the 24-hour customer service window use approved
  templates only; Meta may pause or reject templates [S98].
- Profile must show support contact details; automation needs a
  clear route to a human [S98].
- Enforcement: heavy blocking or reporting limits messages; a
  terminated account may be barred from WhatsApp for good [S98].
- WhatsApp Commerce Policy: the page was not opened (redirect then
  404) [unverified]. Do not state its rules.
- Rimal Roastery example: a broadcast to the 9,400 email list
  members with their numbers is not opted in. We send to no list; only
  people who agreed to WhatsApp messages may get them from the client.
  UAE consent law is in the electronic marketing file.

## 11. Ad review and appeal

- Ads are checked by automated systems and people. A global team of
  over 15,000 reviewers is cited [S91].
- Account Integrity: accounts that egregiously or persistently
  violate may be restricted or removed [S91].
- Appeal steps and time limits were not read from a Meta page
  [unverified]. Secondary guides report: Request Review on the
  ad, or the Account Quality page for restricted accounts; one
  appeal per rejected ad is typical [unverified].
- Rule: after a disapproval, read the stated policy, fix the cause,
  and only then appeal. Do not rebuild the same ad under a new
  name; Meta treats evasion as a violation [S91].
- First checks when ads suddenly stop: Account Quality status,
  special ad category flag, restricted-category age setting, pixel
  or page ownership change.

## 12. Hold the item and ask the client in writing

- Any gambling, crypto, prescription medicine, tobacco or vape
  product, alcohol, or political content.
- Any "permission from Meta" request: the client submits licences.
- A client wants before-and-after imagery or outcome claims.
- A restricted-category ad account is restricted or disabled.

## Choosing

Pick the Meta route by category, and apply the UAE files first
[judgment].
- Prohibited (tobacco, vapes, CFDs, binary options, payday loans):
  leave out whatever licence the client holds [S91][S93].
- Alcohol: the UAE is listed as not allowed; do not boost venue or
  brand posts that show alcohol; a 0% drink needs a clean frame.
- Gambling or prediction products to UAE residents: leave out; ask
  the client in writing.
- Health, weight loss, cosmetic procedure: 18+ targeting, no
  "Struggling with..." openers, regulator approval first [S95].
- Crypto: Meta permission plus a recognised licence from the listed
  UAE regulators; education and news need none [S94].
- Special ad category: UAE-only audience can pick the category that
  fits; any listed region in the audience goes to the account manager.
- Creator post with a gift, fee or commission: paid partnership tag
  and keep it on when boosting.
- Disapproval: fix the stated cause, then appeal; never rebuild the same
  ad under a new name [S91].

Always: minimum age 18 in every restricted category; check the ad-set
age field, not the brief [S97].

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
