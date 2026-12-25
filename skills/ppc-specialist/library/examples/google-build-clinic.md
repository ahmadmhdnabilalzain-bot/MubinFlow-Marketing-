# Google Ads build example: Sama Dental Clinic, Search

Verified: 2026-12-13

Fictional dental clinic in Dubai. Goal: booked consultations. Budget
AED 9,200 a month, two language campaigns.
Break-even cost per booked consultation AED 150;
target cost per lead AED 15 at the enquiry, AED 150 at the booking.

Destination: booking page (calls count only past 60 seconds)

Figures are invented for teaching, not benchmarks. Method:
[Search build](../../playbooks/google-ads-build.md). Clinic wording
follows [regulated ads](../../frameworks/regulated-ads-routing.md).

## Every setting chosen

- Campaign: Search, Search network only, Display expansion off, search
  partners off under AED 3,000 [S809].
- Structure: one campaign per language (Arabic and English,
  the client's choice); AED 150 a day
  each is above 10 x 15 [judgment]; AED 150 x 30.4 = 4,560 a campaign.
- Conversions: primary = booked consultation (imported); enquiry form
  secondary [S4273]. Enhanced conversions on; GCLID in every upload;
  uploads through Data Manager [S4261].
- Bid: Maximise conversions, no target, until 30 conversions [S4255].
- Keywords: phrase and exact only; shared negative list (jobs, free,
  cheap, DIY) [S4254].
- Ads: 8 headlines, 3 descriptions, 2 RSAs per ad group, Arabic written
  natively [S4258]. No outcome claim, no before and after.
- Health data: none sent to Google from the form.

## The build as JSON (the checker passes it)

The JSON is one of the two language campaigns.

```json
{ "platform": "google", "client": { "sector": "clinic" },
  "budget": { "daily": 150, "targetCpa": 15, "monthly": 4600 },
  "google": { "bid": "max_conversions",
    "matchTypes": ["phrase", "exact"] },
  "conversions": { "primaryCount": 1, "enhanced": true,
    "offline": true, "gclid": true, "route": "data_manager" },
  "search": { "matchTypes": ["phrase", "exact"], "negatives": true,
    "headlines": ["Dental care in Dubai", "Book a consultation",
      "Arabic and English staff", "Family dentistry",
      "Clear pricing", "Same week visits", "Gentle care",
      "Licensed clinic"],
    "descriptions": ["Book your consultation online today.",
      "Friendly team, clear plans, no pressure.",
      "Call or book a time that suits you."],
    "adsPerGroup": 2 } }
```

## The non-expert's version

Broad match on "dentist", Target CPA at AED 5, form fills as the
conversion, "Best dentist in Dubai" as a headline, Display on.

- Broad with no negatives pays for job seekers and free-advice clicks.
- AED 5 is far under the market; spend stops [S4255].
- Form fills tell Google nothing about who booked.
- "Best" is a claim the clinic cannot show.

Cost to the client: AED 9,200 buys clicks, not consultations.

## Traps in this case

- **Counting the enquiry as the win.** The booked consultation is
  primary and imported; the form is secondary so bids learn from
  who booked.
- **A target too low.** AED 5 against a market far above stops
  delivery; no target until 30 conversions exist.
- **Health data in the upload.** The form sends no clinical detail to
  Google; the booking import carries click ID and time only.
- **One campaign for both languages.** Budgets, ads and search terms
  differ by language; one campaign each.
- **Search partners on a small budget.** Off under AED 3,000.
- **A superlative headline.** "Best" cannot be shown for a clinic.

## Choosing

- **Phrase and exact or broad.** Phrase and exact until conversions
  and a negative list exist; broad only then, with a target.
- **Calls over 60 seconds.** Count them only if the clinic answers
  calls; otherwise leave them secondary.
- **Maximise conversions or a target.** No target until 30
  conversions; then a target near observed cost.
