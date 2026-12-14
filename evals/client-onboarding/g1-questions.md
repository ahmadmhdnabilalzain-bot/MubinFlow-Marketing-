# G1 questions: platform set-up and tracking audit (client onboarding)

Technical questions with keys (4gs: no hands-on task). Core, then expert, then
selection (4gx).

### G1-Q1 (core)
In what order do you create a Google footprint for a client with nothing, and
why that order?

Expected answer: Owner account (business address, two owners, 2-step on); Search
Console and Business Profile (ownership proofs); GA4 and Tag Manager; Ads
account via a manager link request; links; then conversion actions and the
audit. Create in the order owner, measure, link, then spend, so ownership is the
client's and nothing is built twice.
File: `frameworks/setup-google.md`

### G1-Q2 (core)
Why is auto-tagging switched on in a new Google Ads account before any
conversion work?

Expected answer: The GCLID, a URL parameter added by auto-tagging, identifies
the click; website conversion tracking and offline import depend on it.
File: `frameworks/setup-google.md`

### G1-Q3 (core)
Which kind of conversion cannot carry enhanced conversions, and what do you do
instead?

Expected answer: Conversions imported from GA4 goals are not supported for
enhanced conversions; build a Google Ads conversion action with the Google tag
or Tag Manager.
File: `frameworks/setup-google.md`

### G1-Q4 (core)
What does the agency hold and what stays with the client on Google Ads, GA4 and
Tag Manager?

Expected answer: Ads: Standard for the agency, admin and billing with the
client. GA4: Editor for set-up then Marketer or Analyst, Administrator with the
client. Tag Manager: Edit and Approve for the agency, Publish with the client.
Two client administrators on each.
File: `frameworks/setup-google.md`

### G1-Q5 (core)
What stops a Business Profile phone verification from arriving, and what is
recommended when available?

Expected answer: An automated phone menu cannot receive the code, so use a line
a person answers or a mobile. Video verification is recommended when offered.
Google chooses the options and they cannot be changed.
File: `frameworks/setup-google.md`

### G1-Q6 (core)
Who creates the Meta business portfolio and why never inside the agency's own?

Expected answer: The client's owner, in the licence name, with two admins and
two-factor sign-in. The client entity owns every asset; assets made in the
agency portfolio leave the client unable to leave cleanly.
File: `frameworks/setup-meta.md`

### G1-Q7 (core)
Why must a pixel have exactly one install route?

Expected answer: A plugin and a manual snippet, or a plugin and Tag Manager,
fire every event twice and double the counts.
File: `frameworks/setup-meta.md`

### G1-Q8 (core)
What must match for Meta to de-duplicate a browser and a server event, and
within what time?

Expected answer: The event ID and the event name must match (eventID is the
fourth argument of the fbq call); events sharing both within 48 hours of the
first are dropped.
File: `frameworks/setup-meta.md`

### G1-Q9 (core)
What does WhatsApp Embedded Signup return, and who owns the assets?

Expected answer: The customer's account and phone-number IDs and an exchangeable
token code. The business customer owns the assets and keeps full access in
WhatsApp Manager; the vendor cannot restrict that.
File: `frameworks/setup-meta.md`

### G1-Q10 (core)
Which TikTok set-up is a prerequisite of the Web Conversions objective?

Expected answer: Pixel or Events API set-up; TikTok recommends both together
with de-duplication.
File: `frameworks/setup-other-platforms.md`

### G1-Q11 (core)
What makes a Snapchat pixel and server event the same conversion?

Expected answer: The same unique identifier on both, for the same Pixel ID, one
per conversion (not per session). An order or transaction number is the usual
choice.
File: `frameworks/setup-other-platforms.md`

### G1-Q12 (core)
Where is the LinkedIn Insight Tag found and what status delays are normal?

Expected answer: Measure, then Signals manager, Insight Tag. Status can show
Unverified until a visit, and takes up to about 24 hours to become Active.
File: `frameworks/setup-other-platforms.md`

### G1-Q13 (core)
What does Google Play Console allow when adding an agency user?

Expected answer: Account-level or app-level permissions, groups, and an access
expiry date (without one, access is indefinite); only the owner links a payments
profile.
File: `frameworks/setup-other-platforms.md`

### G1-Q14 (core)
How many include tags may an SPF record use and which ending does Google
recommend?

Expected answer: Up to 10 includes; ending ~all.
File: `frameworks/setup-domain-email.md`

### G1-Q15 (core)
Which DKIM key length for Gmail senders?

Expected answer: 1024 bits or longer is required for personal Gmail; 2048 is
recommended where the provider supports it.
File: `frameworks/setup-domain-email.md`

### G1-Q16 (core)
When do you publish DMARC after SPF and DKIM, and with what first policy?

Expected answer: After SPF and DKIM have worked for about 48 hours; start at
p=none with a report address, then ramp.
File: `frameworks/setup-domain-email.md`

### G1-Q17 (core)
What does Gmail add for senders over 5,000 messages a day?

Expected answer: SPF and DKIM and DMARC (policy may be none), From-domain
alignment, one-click unsubscribe plus a visible link; spam rate under 0.3 per
cent in Postmaster Tools.
File: `frameworks/setup-domain-email.md`

### G1-Q18 (core)
What are the audit gates for the first paid click?

Expected answer: Sections A (ground), B (events) and C (click and customer data)
show no unwaived failure and D has a working banner; E and F gaps only with a
dated closure.
File: `checklists/tracking-audit.md`

### G1-Q19 (core)
What does the DNS script report for two SPF records, and what exit code?

Expected answer: An ERROR "2 SPF records: merge to one"; exit code 1 on any
ERROR.
File: `scripts/dns-auth-check.mjs`

### G1-Q20 (core)
Why lower DNS TTL before a change and keep a zone copy?

Expected answer: A TTL of 300 seconds a day before shortens the wait and the
rollback; a dated zone copy lets you restore it.
File: `frameworks/setup-domain-email.md`
