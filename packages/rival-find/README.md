# @payroll/marketing-rival-find

Step 2 of the social workflow (LEDGER 4ez): choose the five rivals.

- Input: a plain `ClientBrief` (categories, product words, country AE).
- `buildQueries`: English and Arabic, "Dubai", "UAE", and Instagram
  site searches.
- `nicheScore`: overlap of product lines (cots and cribs count as
  beds; toys are a different line), with evidence.
- `uaeSignals`: +971 phone, AED prices, UAE address or delivery, .ae
  domain; two are needed.
- Instagram: handle from site links, else search; the profile is read
  through public-provider (`igFromProvider`); `verified` must be true.
  When the provider does not say, it is "unknown" and the shop is
  rejected, never assumed.
- Ranking: niche score, then followers, then posts in the last 90
  days. Returns the top five with evidence and every rejection with
  its reason.

Search, site reading and Instagram sit behind interfaces. Tests use
recorded, invented shops; live adapters are off unless a key is stored.
