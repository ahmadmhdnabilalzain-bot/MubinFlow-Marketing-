# Worked example: set-up and audit for Marsa Dental Studio (fictional)

Verified: 2026-12-13. A two-chair dental clinic in Sharjah, licensed by the
health authority and the emirate's economic department. The plan buys
Google Search and Meta lead ads, with enquiries by WhatsApp. Owner: Dr
Huda (fictional). The client has a Google account on a personal address,
a Facebook Page run by the receptionist, and a booking widget on a
third-party domain. Files used: [Google](../frameworks/setup-google.md),
[Meta](../frameworks/setup-meta.md),
[tracking audit](../checklists/tracking-audit.md),
[platform set-up playbook](../playbooks/platform-setup-and-audit.md).

## Step 1 and 2: plan lines and what exists

Plan lines: Google Search (bookings), Meta lead ads (enquiries), WhatsApp.
No TikTok, no LinkedIn: nothing to set up there. Ownership read:
- Google account: Dr Huda's personal Gmail. Rule: a business address
  with two owners. Action: new owner login on the clinic's own domain
  email, the personal one kept as the second owner.
- Facebook Page: the receptionist is the only admin and no portfolio
  exists. Action: Dr Huda creates the portfolio (business name equal to the
  licence), becomes admin, adds the receptionist as the second.
- Domain: bought by a former web freelancer in their own name. This is
  the first blocker: no verified domain, no email authentication.

## Step 3: order

Domain transfer first (client-side, 3 to 5 days); then Business Profile
(video verification at the clinic, in opening hours); portfolio, Page,
Instagram, ad account; then GA4, Tag Manager and Ads; then events.

## Step 4: a click path written for the administrator

"Open business.facebook.com while signed in as yourself. Press Create a
business portfolio. Type the clinic's name exactly as on the trade
licence. You will see a page asking for your email: use the clinic
address. When it shows your new portfolio's name at the top left, you
are done. Send us a screenshot of that screen with the page open."
The step ends on something visible. It asks for no password.

## Step 8: the audit, with five live tests

Results: A pass after the domain transfer. B: the booking widget sits on
another domain, so the Google conversion never fires: FAIL. C: the GCLID
reaches the widget URL but is not stored; the CRM record carries none:
FAIL. D: banner present, tags fire before choice: FAIL. E: WhatsApp click
logged, the chat matched by hand: waived for 30 days.

## Decisions

- B: the booking widget supports a thank-you redirect to the clinic's
  own site; the redirect page carries the conversion tag. Fixed by the
  widget vendor's setting, no code. Retest: pass.
- C: add the hidden click-ID field to the enquiry form and pass it in
  the widget's parameters. Retest: a test booking shows the click ID in
  the sheet.
- D: set consent defaults before tags in the container. Retest: with
  consent denied, no ad cookie is written.
- Healthcare category: ad copy and the lead form are read against the
  compliance pack's healthcare rules before the first spend; the
  LinkedIn Insight Tag is not installed on any booking or treatment page.

## Choosing, written down

Why Tag Manager: the clinic changes forms and the agency edits tags
weekly; a plugin would not cover the widget redirect. Why not server
events now: the volume is about 25 leads a month, below the point where
a server job pays back; revisit at 100. Why enhanced conversions on: the
form captures phone and email, the first-party match recovers browser
loss at no cost. Why not the Meta partner-plugin route: the site is
hand-built, so there is no plugin to install.

## Hand-in

First paid click allowed on the day the audit shows B, C and D passed:
dated 12 days after the domain moves. Failed and waived items listed
with owners. No password appears anywhere in the record.
