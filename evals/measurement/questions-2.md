# More questions for the measurement pack

Same form as `questions.md`.

### Q42
A small UAE account wants to target a Customer Match list on Search. What
two conditions decide whether targeting is allowed?
- Answer: 90 days of Google Ads history and more than USD 50,000
  lifetime spend; otherwise the list works only for observation and
  exclusions.
- File: first-party-data-stack.md

### Q43
How long does Customer Match membership last, and what keeps a list
eligible?
- Answer: 540 days; at least 100 members added or refreshed inside that
  window.
- File: first-party-data-stack.md

### Q44
A phone number is `050 123 4567`. How is it prepared for a Google
upload?
- Answer: E.164 with plus and country code (`+971501234567`), then
  SHA-256 and hex or Base64 encoding; never hash an empty string.
- File: first-party-data-stack.md

### Q45
What are the Data Manager API's per-request and per-project limits?
- Answer: 10,000 audience members or 2,000 events per request, 10
  identifiers per record; 300 requests a minute per project; 100,000 a
  day for ingestion.
- File: first-party-data-stack.md

### Q46
A batch of 5,000 audience members is rejected whole. Why, and what
prevents it?
- Answer: the API is fast-fail, so one invalid record fails the request;
  validate client-side and test with `validateOnly` first.
- File: first-party-data-stack.md

### Q47
Does a clean room make a partner data join lawful? When does a UAE
client need one?
- Answer: no, the legal check comes first. Rarely: only when a partner
  holds data the client cannot get otherwise, the lawful basis covers
  the join, and scale justifies it; otherwise first-party lists,
  Conversions API and lift tests.
- File: clean-rooms-and-tag-gateway.md

### Q48
Is there a BigQuery region in the UAE? What follows for the data law?
- Answer: no; Dammam, Doha and Tel Aviv are the Middle East regions. AWS
  has `me-central-1` and Azure UAE North and Central. Hosting abroad is a
  cross-border transfer handled under the compliance pack.
- File: first-party-data-stack.md

### Q49
What must be true to set up the Google tag gateway with a CDN, and which
setup does Google recommend?
- Answer: same-origin paths on the client's domain, two different paths
  (scripts and data); CDN plus server-side tagging is the recommended
  option.
- File: clean-rooms-and-tag-gateway.md

### Q50
Sahaab Skin Clinic asks to upload its patient list for lookalikes. What
do you do?
- Answer: stop; health-related data and sensitive categories are barred
  or sensitive; offer consented visitors and advertising-consented
  leads, and escalate to the account manager and medical director.
- File: first-party-data-stack.md

### Q51
Does the gateway promise a conversion uplift, and how is it tested?
- Answer: no figure is given; compare Google tag conversions with the
  order system before and after for two weeks each (to measure).
- File: first-party-data-stack.md
