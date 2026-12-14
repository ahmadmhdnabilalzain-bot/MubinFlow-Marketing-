# Session replay and heatmaps under the UAE data law

Verified: 2026-12-10 (tool settings read on the vendors' pages); masking
methods re-read 2026-12-14 [S15707].

Use it before installing or changing a recording or heatmap tool, and
when a client asks "can we watch what users do". The tools and their
free limits are in [tools](../tools.md). The law and consent standard
are the compliance pack's: read its data protection file and its
cookies and tracking file, and its stop rules. This file holds only
what a CRO does with them.

## Position to take with the client [judgment]

A recording is personal data: it can hold a name typed into a form,
an address, a health reason for a booking. The compliance pack's
reading is that onshore consent is the safe basis for analytics tags
and that the executive regulations were still unpublished at its last
check, so build to the stricter standard and record it. Say that
plainly; do not say the client is compliant.

## Set-up rules

1. Decide the standard first, per client, in the tracking plan, from
   the compliance pack's cookies file. Done when the plan names the
   standard and who signed it.
2. Load the tool only after consent where the standard says opt-in.
   Clarity's consent mode sets cookies only after a valid signal
   [S85]; without it, sessions fragment and full replays can be
   unavailable [S33]. Keep it on for the UAE site; the compliance
   pack decides what consent a UAE visitor is owed.
3. Mask by default. Clarity masks inputs and drop-downs in every
   mode and offers Strict, Balanced (the default) and Relaxed; masking
   changes apply to new recordings only and can take up to an hour
   [S84]. PostHog masks inputs by default and masks in the browser, so
   masked text is never sent [S86].
4. Choose Strict for health, finance and legal clients, and for any
   page that shows personal data on screen (account, booking
   confirmation, invoice) [judgment]. Mask by element or attribute
   for those pages even in Balanced [S84].
5. Never record: payment steps, password and ID fields, anything the
   compliance pack calls sensitive (health, religion, ethnicity,
   biometrics), and pages behind a login for a clinic or advisory
   client unless the signer approves in writing [judgment].
6. Set retention to the shortest that serves the task. Clarity keeps
   recordings up to 30 days [S33]. Do not export recordings into
   decks or shared drives; quote the observation, not the clip
   [judgment]. Screen recordings that showed real data follow the
   compliance pack's retention file.
7. Put the tool in the privacy notice: what is recorded, why, how
   long, how to withdraw. Done when the notice text is with the
   client's counsel or named signer.

## Work rules

- Watch for a question, not for browsing. Write the question first
  ("where do people stop on the quote form"), sample 20 sessions of
  one segment, record what you saw, then stop [judgment].
- Recordings show what, not why; pair with the
  [user research playbook](../playbooks/user-research.md).
- Heatmaps on fewer than about 1,000 views per page and device are
  unreliable [judgment]; say so in the finding.
- Rage-click and dead-click flags are leads to a defect, not proof of
  a cause.

## Failure modes

- Tool installed before the banner; consent gap found in an audit.
- Balanced mode on a booking confirmation page showing a name.
- Masking changed and not rechecked: open one new recording and
  confirm the field shows masked characters before sampling [S84].
- Recordings shared with the client team by link with no expiry.

## Acting alone

Read recordings the client has already consented to and masked. Install
or change any tool, setting or retention only once the automated
gates pass and the client releases it.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Masking methods, read 2026-12-14

Clarity has three ways to mask, and they stack [S15707]:

- Mode (Settings, Masking): Strict masks all text; Balanced masks
  numbers and email addresses as sensitive; Relaxed masks no page text.
  Inputs and drop-downs are masked in all three and cannot be changed.
- By element: add a CSS selector (`.class`, `#id`, `element`) and set it
  to mask or unmask; it applies to every child in the DOM.
- By attribute: `data-clarity-mask="True"` or `data-clarity-unmask="true"`
  in the markup; it overrides what is set on the website. Put it in the
  template for the booking confirmation, so it survives a settings
  change.
- Only project administrators can change masking; changes reach new
  recordings only, within about an hour, never old ones [S15707].
- Content inside style sheets and style tags is not masked: never put
  personal data in CSS (for example a name in a `content:` rule)
  [S15707].
- A masked element is not uploaded at all, so the page cannot be
  reconstructed from the recording [S15707].
- A child set to unmask under a masked parent shows, as the vendor's
  own example does; check nested rules in one new recording [S15707].

## Choosing

- Clinic, law, finance, any page that shows a name or reason for visit:
  Strict plus attribute masking in the template. Does not fit: Relaxed
  with element lists, which fail the day a new class appears. Near
  alternative: heatmaps only (no recordings), if the client will not
  sign off on any session recording.
- Shop or content site with no personal data on screen: Balanced, with
  the cart, account and confirmation pages masked by attribute.
- A single question about one step (where do people stop on the quote
  form): 20 sessions of one segment, then switch recording off. Does
  not fit: leaving it on to "see what turns up".
- A client who wants "to watch everything": decline recording of
  logged-in areas, offer an event funnel and a moderated test with a
  consenting participant instead.

## More traps

- Trusting the default mode on a page that shows text a person typed
  earlier (a confirmation page echoing a name in a heading).
- Masking set after launch and read as retroactive: old recordings stay
  as they were; delete them if they hold data [S15707].
- Testing the mask logged in as the admin, with a different template
  from the one customers see.
- Clips pasted into decks. Quote the observation, link no clip.
