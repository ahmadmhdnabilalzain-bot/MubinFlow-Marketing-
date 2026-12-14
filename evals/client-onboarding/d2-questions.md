# Questions: client-onboarding, unit D2 (depth review)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### D2-Q1 (basic)
Which SPF terms count towards the limit of 10 DNS lookups?

Expected: include, a, mx, ptr, exists and the redirect modifier. ip4, ip6
  and all do not count. Nested includes count.

File: frameworks/setup-domain-email.md

### D2-Q2 (expert)
What happens when an SPF record goes over the limit, and what else gives
the same result?

Expected: Permerror: the check fails for every message. Two SPF records
  on one domain also give permerror.

File: frameworks/setup-domain-email.md

### D2-Q3 (expert)
A client's DMARC reports are to go to a report service on another domain.
What extra DNS record is needed and where?

Expected: The receiving domain publishes a TXT record named like
  client.ae._report._dmarc.<service domain> with value v=DMARC1; otherwise
  reports are not sent.

File: frameworks/setup-domain-email.md

### D2-Q4 (selection)
A small clinic with one mailbox host and one newsletter tool, and a
spoofed bank-adjacent brand. Which DMARC path for each?

Expected: Clinic: p=none with reports, then quarantine at pct=25 after a
  clean month, not reject on day one. Spoofed brand: ramp to reject
  because spoofing harms customers.

File: frameworks/setup-domain-email.md

### D2-Q5 (expert)
What does strict alignment (adkim or aspf = s) break for a platform
sending from mail.client.ae?

Expected: It needs an exact match, so mail.client.ae fails strict
  alignment against client.ae. Relaxed (the default) passes.

File: frameworks/setup-domain-email.md

### D2-Q6 (basic)
What are the Tag Manager container permission levels, lowest to highest?

Expected: Read, Edit (workspaces and edits, no versions), Approve (adds
  versions, no publish), Publish.

File: frameworks/setup-google.md

### D2-Q7 (expert)
Why should the client's Search Console property have two verified owners?

Expected: If every verified owner loses access every user loses the
  property. Removing a token unverifies that owner.

File: frameworks/setup-google.md

### D2-Q8 (selection)
A client's registrar login cannot be reached and the site is on a hosted
builder. Which Search Console property type and verification method, and
why not the Domain property?

Expected: URL prefix with the builder's own route, or the HTML tag, or the
  GA4 or Tag Manager method. The Domain property needs a DNS TXT record at
  the registrar.

File: frameworks/setup-google.md

### D2-Q9 (selection)
An agency needs API access to a client's WordPress site. Shared login or
application password, and why not the other?

Expected: Application password: 24 characters, revocable per application,
  shows last use within a day, HTTPS only. A shared login cannot be revoked
  per use and leaves no audit.

File: frameworks/setup-domain-email.md

### D2-Q10 (basic)
How many business portfolios can one person create, and how many portfolios
can an asset such as an ad account belong to?

Expected: Up to 2 created personally (no limit on membership); each asset
  belongs to only 1 portfolio.

File: frameworks/setup-meta.md

### D2-Q11 (expert)
Name the three Meta domain verification methods and what verification then
lets you control.

Expected: Meta tag on the home page, an uploaded HTML file, or a DNS TXT
  record; free. You then assign which Pages may edit link previews on ads.

File: frameworks/setup-meta.md

### D2-Q12 (selection)
A client asks you to promise Meta business verification for the WhatsApp
Business Platform. What do you check first and why not just promise it?

Expected: Security Center in the portfolio shows Start verification or
  Ineligible. Not every business is offered it, and it needs a registered
  legal entity and a code to the business phone or email, or domain verify.

File: frameworks/setup-meta.md
