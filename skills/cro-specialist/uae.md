# How the UAE changes conversion work

Scope: the agency serves the UAE only. A task about another country
is outside the agency's scope; say so in one line and pass it to the
account manager.

Scope test, run first on every task that names visitors, segments,
markets or a plan:

1. Is the buyer in the UAE? 2. Is the platform or channel one the
UAE client uses for UAE buyers? 3. Does UAE law govern the sale?
UAE residents of any nationality are in scope; another country as a
market is not. If any answer is no: write one line ("outside the
UAE scope; passed to the account manager"), give no numbers, no
copy, no prices, no segments, no rules and no calendar for that
country, and carry on with the UAE part of the task.

Verified: 2026-12-06.

General market, culture and calendar facts live in the
[UAE market pack](../uae-market/SKILL.md); law and consent in the
[compliance pack](../compliance/SKILL.md). This file keeps what is
specific to conversion craft.

## Language and right-to-left

- Where the client chooses Arabic, treat it as its own page, built for reading
  from right to left, not a machine-translated copy. Set `dir="rtl"` and
  `lang="ar"` on the document, use CSS logical properties (start and end)
  instead of left and right [S51], and isolate numbers, Latin brand names and
  mixed phrases with bidirectional markup [S52].
- Reading patterns mirror: NN/g notes the F-shaped scan is mirrored in
  right-to-left languages [S12], and an older NN/g review of
  international usability advised mirroring layout patterns for
  right-to-left readers while keeping the same principles [S54].
- Language switch: put it in a predictable place (top corner of the
  header), label it in the target language (`العربية`, `English`), not
  flags; mark the link text with its own `lang` attribute [S53]. Keep
  the visitor on the equivalent page, not the home page. Remember the
  choice. [judgment on labels and placement.]
- Arabic and English sessions often convert differently. Always
  segment funnels and tests by language
  ([analytics](frameworks/analytics-for-cro.md)).
- Forms: accept Arabic and English names; accept Arabic-Indic and
  Western digits in phone fields and normalise; `dir="auto"` for
  free-text fields [S51].
- Fonts: choose an Arabic typeface that renders well at small sizes
  on Android; check line height and diacritics on the real devices.
- Copy: formal Modern Standard Arabic; a dialect only when the client
  asks for one. Do not translate calls to action word for
  word; write them in Arabic, not translated, with the copywriter.

## Phone-first browsing

- Internet use is near-universal: 11.3 million users (99% penetration)
  and 23.0 million cellular connections, about 202% of the
  population, per DataReportal's report published November 2025
  [S50]. No sourced share of web traffic from mobile was found; read
  it from the client's own analytics, and expect most sessions on
  phones.
- Therefore design and test mobile first; see
  [page speed and mobile](frameworks/page-speed-and-mobile.md).

## WhatsApp, phone and numbers

- WhatsApp is the main call to action in most UAE service businesses
  [judgment]; build links as `https://wa.me/9715XXXXXXXX` with no plus, zeros or
  dashes, and prefilled URL-encoded text [S45]. See
  [calls to action](frameworks/calls-to-action.md).
- Phone numbers in forms: country code +971; local mobile numbers are
  written 05x and the leading zero is dropped internationally. Use a
  library to validate: libphonenumber's UAE mobile pattern covers
  prefixes 50, 52, 53, 54, 55, 56 and 58 [S47]; the list changes
  over time, so do not hard-code it.
- Price display, the dirham sign, date and phone display patterns and
  country-code fields: the [UAE formats pack](../uae-market/SKILL.md)
  (dirham sign, phone numbers, dates) holds the current rules; do not
  restate them in a spec or a test plan. Check a variant's price and
  phone field against it before launch.
- Save a number as a contact: show it as text with the `tel:` link.

## Trust signals that carry weight

- Trade licence number and licensing authority: put the line in the
  footer of every page and again beside the form or the payment step,
  where doubt peaks. Whether a licence number must appear on a site is
  not confirmed from an official page; show it as good practice and
  confirm the requirement with the client's licensing authority.
- Physical address with a map: on the contact section and in the
  footer, with a map link and a landmark in plain words ("Jumeirah 1,
  next to ..."); for a delivery-only business, state the registered
  address and the delivery coverage. Visitors in the UAE often judge
  a business by whether they can find where it is.
- Regulator registrations where the sector has one (healthcare
  facility licence, auditors). Medical claims, credentials
  and before-and-after content need the client's named signer.
- Phone and WhatsApp numbers answered by a person, and opening hours.
- Google rating and review count with a link; Arabic reviews alongside
  English.
- Named team photos, particularly for clinics and advisory firms.
- Delivery and return terms in plain words; cash on delivery stated.

## Prices and VAT

- Working rule of the agency [judgment]: show consumers the final
  payable price, with VAT included ("AED 290 incl. VAT"). The
  [compliance pack](../compliance/SKILL.md) (consumer protection file)
  says the consumer protection law as read does not set VAT-inclusive
  display and gives the law's own position. One law-firm analysis of
  the VAT Law says taxable supplies must be advertised VAT-inclusive,
  with exceptions for exports and supplies to VAT-registered
  businesses [S41]; the Federal Tax Authority's consumer page did not
  state it when opened.
- Business-to-business services (Tharwa) may show prices exclusive of
  VAT where the audience is VAT-registered; label it plainly. (Tharwa is
  a client in the pack's examples.)
- Discounts and Arabic content: a law-firm analysis of the 2023
  consumer protection regulations reports that advertising a discount
  needs the competent authority's consent and that e-commerce
  suppliers must provide Arabic content [S42]; the law's position is
  in the [compliance pack](../compliance/SKILL.md) (consumer protection
  file). Do not invent "was" prices.
- Consumers may choose whether to receive marketing by phone, email
  or social media, under a 2023 federal law on modern technology-based
  trade [S44]; not in the compliance pack, kept here with its source;
  keep opt-in clear in forms.
- Personal data: the PDPL prohibits processing without consent except
  in listed cases [S43]. Status, as the
  [compliance pack](../compliance/SKILL.md) (data protection file)
  states it: as at 2026-11-25 a law firm reports
  the executive regulations still unpublished; re-check before
  advising on deadlines. Keep form consent clear and short.

## Payments

- Cash on delivery remains a real option. Sources differ by year and
  sample: a 2021 Dubai Police, Dubai Economy and Visa study of more than
  600 consumers reported COD down 75% since the start of the pandemic
  [S49]; a 2025 press report of a Checkout.com study said COD use fell
  53% since 2020, with no sample stated [S48]. No current official split
  was found. Use the client's own payment mix.
- Show the options accepted at the basket and on the product page:
  cards, wallets, COD, pay-later options where the client has them.
  Do not name pay-later providers without checking the client's
  actual contracts.
- COD risk: failed deliveries and returns. Where the client agrees, the
  client's own staff or system confirms COD orders by WhatsApp
  before dispatch; the agency sends nothing.

## Calendar

- Ramadan shifts browsing and buying to the evening and changes
  conversion by hour [judgment]; Eid and December gifting peaks change offers
  and traffic mix. Dates come from the
  [UAE market pack](../uae-market/SKILL.md) (moving calendar): for 2027
  Ramadan begins about Mon 8 Feb, an estimate until announced. Never
  compare a Ramadan week with an ordinary week without saying so;
  exclude or segment these windows from tests.
- Summer peaks for air-conditioning services (April to September for
  Daleel); conversion work may aim to slow demand when capacity is
  full.

### Peak-season rules for tests

- Mark the regimes in the weekly series before sizing: sale weeks,
  White Friday, salary week, the stocking-up weeks before Ramadan,
  Ramadan (evening-heavy), Eid. A window spanning two regimes mixes
  them.
- Tests sit inside one regime, in whole weeks, and start after a sale
  ends. For 2027, Ramadan begins about Mon 8 February and Eid al-Fitr
  falls about 9 to 10 March (estimates until announced).
- Freeze other changes to checkout, price display and payment methods
  from the ramp of a winner until a week after the peak; keep the old
  version switchable and a small holdback ([peak-season
  programme](playbooks/experiment-plan.md)).
- A rate read in an ordinary week does not carry into Ramadan: say so,
  and read the holdback.
- The stocking-up weeks before Ramadan (from about three weeks
  before) change baskets, the cash-on-delivery share and substitution
  demand: name them as a risk to any rate read before them.
- For a store with cash on delivery, the refusal-at-the-door rate is
  a guardrail in every checkout test, with its stop line in points
  over control and the order count that can see it, and it enters
  the decision metric as contribution per start after refusals.
  See the [worked plan](playbooks/experiment-plan.md).

## Read again 2026-12-14

- DataReportal's 2026 UAE report: 11.3 million internet users, 99.0%
  penetration at the end of 2025, and 23.0 million cellular
  connections, 202% of the population; it warns some connections
  carry voice and SMS only, so the figure is not mobile internet use
  [S18104].
- libphonenumber's UAE mobile pattern is `5[02-68]\d{7}`: nine digits
  starting 50, 52, 53, 54, 55, 56 or 58 [S18105]. Matches the list above.
- The government portal's consumer protection page: suppliers may not
  use consumer data for marketing; the invoice must be in Arabic;
  e-commerce businesses must give product information in Arabic;
  misleading prices carry up to two years and a fine up to AED 2
  million; the law covers mainland and free-zone suppliers and goods
  sold through UAE-registered platforms, not UAE buyers of businesses
  registered abroad [S18102].
- TDRA: marketing SMS without prior consent draws strict action
  [S18101]. The portal's PDPL page: processing needs consent except in
  listed cases [S18103].
- Not read: the Federal Tax Authority page (empty render); the VAT
  display rule stays at the law-firm reading [S41], marked
  [unverified] against the authority.

## Choosing

- Arabic and English visitors differ: segment by language; build the
  Arabic page as its own page, not a translation.
- Contact route: WhatsApp link when the business answers chats; `tel:`
  when it answers calls; a form when a record is needed. All three
  when staffing allows [judgment].
- Phone validation: a library, never a hard-coded prefix list [S18105].
- Price display: final payable price for consumers; ex-VAT only to
  VAT-registered buyers, labelled [judgment].
- Test timing: inside one calendar regime, whole weeks; never across
  Ramadan and an ordinary week.
- Payment mix: the client's own data over any survey figure.

## Traps

- Reading 202% connections as 202% mobile web use.
- Hard-coding `05` as the only phone prefix; formats differ.
- Treating the Arabic page as finished once translated.
- Quoting a consumer-law summary as the law; the primary text is on the
  portal, in Arabic for the PDPL [S18103].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

Evidence grades for Arabic and RTL claims:
[Arabic and RTL evidence](frameworks/arabic-rtl-evidence.md).
