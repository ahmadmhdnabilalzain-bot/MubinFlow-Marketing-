# Session replay and heatmaps under the UAE data law

Verified: 2026-12-10 (tool settings read on the vendors' pages).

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
   Clarity's consent mode sets cookies only after a valid signal and
   enforces consent for visitors from the EEA, UK and Switzerland
   [S85]; without it, sessions fragment and full replays are
   unavailable there [S33]. A UAE client with European visitors needs
   this on.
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

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
