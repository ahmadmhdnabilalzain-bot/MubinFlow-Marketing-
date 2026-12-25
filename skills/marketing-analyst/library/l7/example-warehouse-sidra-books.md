# Example: GA4 export to a reporting table, Sidra Books (invented)

Invented business: an online bookshop in Dubai. All figures are invented.

Question: which landing pages bring buyers, by week, for Arabic and
English pages?

1. Linked the daily export on 1 October; history before that is not
   available, so the first report started there.
2. Dry run of the weekly query on `events_*` for 60 days: 1.9 GB;
   maximum bytes billed set at 5 GB; daily quota set. Paid usage was
   cleared with the owner first.
3. `export-checks.mjs gaps` on the 61 table names found one missing
   date (2 November); the export was re-checked and the gap noted in
   the report, as an export cannot be re-run.
4. Clean table: page path, language, `ga_session_id`, purchase value;
   `user_pseudo_id` kept only as a count of distinct users.
5. Scheduled under a service account; the last three days reload.
6. Totals against the GA4 interface: purchases within 3 percent; the
   cause list named consent-declined visitors.
7. Result: Arabic product pages 38 percent of sessions, 31 percent of
   purchases; the finding went to the Conversion Specialist as a test idea.

Choosing note: the interface could not split by path and language
together; a connector would not give sessions by path. Raw export won.
