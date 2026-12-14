# B6 questions (client onboarding): Search Console, BigQuery, LinkedIn

Questions with keys, fix wave 2.

### B6-Q1 (core)
A pull for a whole brand returns nothing for `https://client.ae/`. The
property list shows `sc-domain:client.ae`. What went wrong?

Expected answer: The `siteUrl` forms differ: a URL prefix names one
protocol and host and ends in a slash; a Domain property is written
`sc-domain:client.ae` and covers every subdomain and protocol. Use the
string exactly as `sites.list` prints it.
File: `frameworks/setup-search-console.md`

### B6-Q2 (expert)
Which verification methods work for a Domain property, and what does a
DNS check on a URL-prefix property also do?

Expected answer: DNS record only. A DNS-verified URL prefix also verifies
the Domain property. HTML file, tag, Analytics and Tag Manager are URL
prefix only.
File: `frameworks/setup-search-console.md`

### B6-Q3 (expert)
A client wants GA4 streaming to BigQuery in a project with no billing.
What do you say?

Expected answer: A project without billing is the sandbox: no streaming,
10 GiB lifetime storage, tables expire after 60 days. Link into the
client's billing project; streaming costs USD 0.05 per GB (about 600,000
events to the GB) and leaves out new-user traffic source data; daily is
the default choice. The client approves the spend.
File: `frameworks/setup-ga4-bigquery.md`

### B6-Q4 (selection)
A standard GA4 property sends 900,000 events a day. Daily or streaming,
and what else?

Expected answer: Daily; the standard limit is 1,000,000 events a day and
a property that keeps exceeding it has the daily export paused with no
reprocessing. Plan event exclusions and recheck monthly. Streaming has no
limit but has gaps and costs.
File: `frameworks/setup-ga4-bigquery.md`

### B6-Q5 (expert)
Which LinkedIn Page roles do you request for the agency, and who keeps
super admin? Why can an add fail?

Expected answer: Content admin for the posting user, analyst for a
reporting-only user, plus the paid media roles the plan needs (Sponsored
Content poster, Lead Gen Forms manager); the client keeps super admin.
An add fails on pending requests, an unverified account, the Page's
admin limit or the daily limit (wait 24 hours); the person must be a
connection up to 3rd degree who follows the Page.
File: `frameworks/setup-other-platforms.md`

### B6-Q6 (expert)
A report service on another domain will receive the client's DMARC
reports. Who publishes the extra TXT record?

Expected answer: The report service, in its own zone, at
`client.ae._report._dmarc.<service domain>` with `v=DMARC1;`. The
client's administrator adds nothing for it.
File: `frameworks/setup-domain-email.md`
