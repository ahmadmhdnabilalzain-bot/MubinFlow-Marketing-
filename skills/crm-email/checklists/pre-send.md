# Checklist: pre-send

**Advice only: not a service we sell.**

Run before any email, WhatsApp or SMS send is prepared for release.
Every item passes or fails on evidence; attach the
evidence to the build sheet.

## Audience and consent

- [ ] Segment rule saved; count at build time written down.
- [ ] Every recipient has recorded consent for this channel; the
      export shows source and date for a random 20.
- [ ] Unsubscribed, suppressed, bounced and complained contacts are
      excluded; counts of each are on the sheet.
- [ ] Contacts in a conflicting flow or with an open complaint are
      excluded.
- [ ] For SMS and WhatsApp promotions: consent record, send time inside
      09:00 to 18:00 UAE time (working rule), and the list screened
      against the Do Not Call register, as the compliance pack's
      electronic marketing file reads it
      ([compliance](../../compliance/SKILL.md)).
- [ ] For SMS: approved AD- sender ID checked.

## Content

- [ ] Subject, preview text and first line read as one message.
- [ ] Every link opens the right page on mobile; UTM values match the
      taxonomy; no link points to a staging site.
- [ ] Tokens render with real and empty test values.
- [ ] Arabic merge fields: test rows for a Latin name, a feminine and a
      masculine member, an empty gender, and the counts 0, 1, 2, 3, 11
      with their nouns; all read correctly (see
      [segmentation](../playbooks/segmentation-personalisation.md)).
- [ ] Arabic version reads right-to-left in the test render; numbers,
      AED amounts and dates read correctly.
- [ ] Claims, prices, dates and offer end are the approved ones; any
      sector claim has the client's own sign-off.
- [ ] Alt text on every meaningful image; plain-text part exists.

- [ ] Personal blocks (recent items, name, balance): each block's key
      equals the recipient's key on a seed set of 20 profiles; the
      fallback count on the test render is read; health and finance
      details are not in the email.
- [ ] No sync or import job runs between audience lock and the end
      of the send.

## Technical

- [ ] Sender passes SPF, DKIM and DMARC alignment in a test message.
- [ ] Bulk email carries one-click unsubscribe; the link works.
- [ ] Test send reached the seed list: Gmail, Outlook, Apple Mail,
      one Android and one iPhone (the client's team runs it);
      screenshots attached.
- [ ] For WhatsApp: template is approved, category fits the content,
      the variables match the approved sample.

## Release control

- [ ] Frequency cap respected; no contact receives more than the cap.
- [ ] Release gate named: sends above the stated list size wait for a
      named person's explicit release.
- [ ] Stop rules set: complaint, bounce and error thresholds stop the
      send (safe stop: the specialist pauses, logs it and escalates
      urgently, `stop-rule`, to the performance lead and the account
      manager); restarting is a release.
- [ ] Measurement ready: events live, read date set.
