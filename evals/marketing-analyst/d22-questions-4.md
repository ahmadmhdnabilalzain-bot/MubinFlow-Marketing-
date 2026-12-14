# Questions D22: marketing analyst depth pass, part 4

Answer from the pack alone. Sources S14139 to S14141, read 2026-12-14.
Expert items are marked (expert). Selection items are marked (selection).

### Q97
What is the GA4 daily BigQuery export limit for a standard property?

Expected: 1 million events a day [S14139].

File: library/l7/playbook-warehouse-build.md Export settings

### Q98 (expert)
Streaming totals and daily totals differ for yesterday. Which do you
report and why?

Expected: the daily export; streaming is best effort and can miss late
  or failed events; user attribution can lag up to 24 hours.

File: library/l7/playbook-warehouse-build.md Export settings

### Q99 (selection)
A client wants same-day sales numbers and a weekly CRM join: streaming
or daily?

Expected: daily for the CRM join and reports; streaming only for a
  labelled "today so far" with gaps accepted in writing.

File: library/l7/playbook-warehouse-build.md Choosing

### Q100
Gross takings AED 118,400, ad spend AED 21,000. What is gross ROAS and
what is ROAS on net revenue after refunds in the worked case?

Expected: gross about 5.64; net after VAT and refunds 5.04; report
  contribution beside both.

File: library/l7/playbook-ecommerce-report.md Contribution arithmetic

### Q101 (expert)
Board asks for ROAS only. Reply.

Expected: ROAS never appears without contribution or a stated reason;
  give both bases and the contribution after costs, with "not known"
  rows where costs are missing.

File: library/l7/playbook-ecommerce-report.md Decision rules 1

### Q102 (selection)
Marketplace seller or own-store shop: which report?

Expected: own-store fits this report; a marketplace seller needs the
  platform's retail-media reports because the platform owns the orders.

File: library/l7/playbook-ecommerce-report.md Choosing

### Q103
Eid Al Fitr length according to the portal, and how is it decided?

Expected: 1 to 3 Shawwal (four days where Ramadan has 30 days);
  Islamic holidays follow moon sighting [S14141].

File: uae.md Calendar page re-read

### Q104 (expert)
Your plan uses 8 February 2027 for Ramadan. What status and what
check?

Expected: forecast until announced; a re-check date about two weeks
  before; plan with a range of one or two days.

File: uae.md Decision rules 6

### Q105 (selection)
A National Day campaign and a Ramadan campaign: same-date or
event-aligned baseline?

Expected: National Day is a fixed date (same-date baseline fits);
  Ramadan moves, so align by event.

File: uae.md Choosing
