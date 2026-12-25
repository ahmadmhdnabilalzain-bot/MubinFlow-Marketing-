# G1 questions, part 2: expert and selection (client onboarding)

Technical questions with keys (4gs: no hands-on task). Core, then expert, then
selection (4gx).

### G1-Q21 (core)
What is a click path written for the client's administrator required to end on?

Expected answer: A visible result the person can confirm, plus a screenshot
request; it asks for no password.
File: `playbooks/platform-setup-and-audit.md`

### G1-Q22 (expert)
Time zone and currency of a new Ads account and ad account: why decide them at
creation, and what do you check across systems?

Expected answer: They are fixed after creation, so a wrong choice means a new
account. Check Ads, GA4, the shop and CRM agree (AED, Asia/Dubai) or day totals
never reconcile.
File: `frameworks/setup-google.md`

### G1-Q23 (expert)
Why reject on day one of DMARC is a trap, and what is the ramp?

Expected answer: Invoices, booking and newsletter systems all send as the
domain; any unsigned one vanishes. Ramp: p=none with reports 2 to 4 weeks, fix
failing senders, quarantine with t=y (RFC 9989 has no pct), then
quarantine, then reject with t=y, then reject for a domain never forged.
A shared system you do not control stays at none and logs why.
File: `frameworks/setup-domain-email.md`

### G1-Q24 (expert)
A domain with the web host's SPF and the mail provider's SPF both published:
what happens and the fix?

Expected answer: Two SPF records on one domain fail the check; merge them into
one record listing both senders ending ~all, then retest the headers.
File: `frameworks/setup-domain-email.md`

### G1-Q25 (expert)
Why can the audit pass on the agency's laptop and fail for real visitors?

Expected answer: An ad blocker or cached state in the agency browser can change
what fires; test in a clean session too. A green status is not proof: read the
counts.
File: `playbooks/platform-setup-and-audit.md`

### G1-Q26 (expert)
The booking widget sits on another domain and the Google conversion never fires;
the click ID is lost. What are the two fixes?

Expected answer: A thank-you redirect to the client site that carries the tag (a
vendor setting), and a hidden click-ID field passed through the widget
parameters into the CRM; retest with a live booking.
File: `examples/g1-setup-marsa-dental.md`

### G1-Q27 (expert)
What is the 2048-bit DKIM key trap?

Expected answer: A long key split into two strings that a DNS panel saves with a
stray space; compare the published record to the one the platform shows.
File: `frameworks/setup-domain-email.md`

### G1-Q28 (expert)
Why must the sender domain and the visible From align, and what happens when a
platform sends as its own domain?

Expected answer: DMARC passes only when SPF or DKIM authenticates the same
domain as the visible From; a platform signing as its own domain does not align
and fails DMARC.
File: `frameworks/setup-domain-email.md`

### G1-Q29 (expert)
Why keep the LinkedIn Insight Tag off booking and treatment pages of a clinic?

Expected answer: Its terms say not to install it on pages collecting sensitive
data such as specific health or finance services; confirm with the client's
counsel.
File: `frameworks/setup-other-platforms.md`

### G1-Q30 (selection)
Brief: an information site, one form, no developer, AED 3,000 a month on
Google and
Meta. Tag Manager, plugins or direct tags?

Expected answer: Direct Google tag and the platform pixel by the CMS field or
plugin. A container adds a place to break and no benefit when fewer than three
tags fire and nobody will change tags weekly; Tag Manager would fit a site with
many tags or weekly edits.
File: `frameworks/setup-google.md`

### G1-Q31 (selection)
Brief: a clinic with 40 enquiries a day across three staff and a CRM. WhatsApp
Business app, platform through a vendor, or self-built Cloud API?

Expected answer: Platform through a vendor with Embedded Signup. The app fits
one or two staff and under about 100 chats; self-built fits only a client with
an engineering team and is the dearer hour for anyone else.
File: `frameworks/setup-meta.md`

### G1-Q32 (selection)
Brief: a hosted site builder with no DNS access. Search Console Domain property
or URL prefix?

Expected answer: URL prefix with the HTML tag or Tag Manager method. The Domain
property needs one DNS TXT record at the registrar and fits when the registrar
is reachable and all subdomains matter.
File: `frameworks/setup-google.md`

### G1-Q33 (selection)
Brief: a client's root SPF record already holds nine `include:` terms,
staff and invoice mail run on it, and one more sending platform is to be
added. Add the include to the root, or do something else?

Expected answer: Do not add it to the root: the standard allows ten lookups,
nested ones count, and at eight or more you act first. Give that sender a
subdomain with its own SPF; never write a second record on one domain.
File: `frameworks/setup-domain-email.md`

### G1-Q34 (selection)
Brief: plan buys Google and Meta only; client asks for TikTok and Snapchat
accounts "while we are at it". What do you do?

Expected answer: Set up only what the plan buys. Ask the account manager for a
plan change first; an unused account is a security and billing surface with no
return.
File: `examples/g1-setup-zaitoon-bakery.md`

### G1-Q35 (selection)
Brief: 25 leads a month. Meta server events via Tag Manager server container or
a partner connector or nothing?

Expected answer: Not a server container: its cost exceeds the return at that
volume; use the platform pixel and revisit near 100 leads a month. Partner
connector only if the CMS has one; server-side fits an agency with a server
budget.
File: `examples/g1-setup-marsa-dental.md`

### G1-Q36 (selection)
Brief: sole trader with one address and no second person. Two owners on every
asset?

Expected answer: Depart from the rule: one owner plus a recovery contact written
in the file; the second owner needs a second company address.
File: `frameworks/setup-google.md`

### G1-Q37 (selection)
Brief: a client who only wants WhatsApp enquiries, no ads yet. Meta ad account
now or later?

Expected answer: Embedded Signup path now; skip the ad account until ads are
bought, and start business verification before WhatsApp API work since messaging
features lean on it.
File: `frameworks/setup-meta.md`


