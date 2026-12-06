# Checklist: pre-send

Run before releasing any email, WhatsApp or SMS send. Every item passes
or fails on evidence; attach the evidence to the build sheet.

## Audience and consent

- [ ] Segment rule saved; count at build time written down.
- [ ] Every recipient has recorded consent for this channel; the
      export shows source and date for a random 20.
- [ ] Unsubscribed, suppressed, bounced and complained contacts are
      excluded; counts of each are on the sheet.
- [ ] Contacts in a conflicting flow or with an open complaint are
      excluded.
- [ ] For SMS: consent record, sending hours (not 21:00 to 07:00) and
      approved AD- sender ID checked. The Do Not Call register applies
      to voice calls only; check it before any telemarketing call.

## Content

- [ ] Subject, preview text and first line read as one message.
- [ ] Every link opens the right page on mobile; UTM values match the
      taxonomy; no link points to a staging site.
- [ ] Tokens render with real and empty test values.
- [ ] Arabic version reads right-to-left in the test render; numbers,
      AED amounts and dates read correctly.
- [ ] Claims, prices, dates and offer end are the approved ones; any
      sector claim has the client's reviewer sign-off.
- [ ] Alt text on every meaningful image; plain-text part exists.

## Technical

- [ ] Sender passes SPF, DKIM and DMARC alignment in a test message.
- [ ] Bulk email carries one-click unsubscribe; the link works.
- [ ] Test send reached the seed list: Gmail, Outlook, Apple Mail,
      one Android and one iPhone; screenshots attached.
- [ ] For WhatsApp: template is approved, category fits the content,
      the variables match the approved sample.

## Release control

- [ ] Frequency cap respected; no contact receives more than the cap.
- [ ] Release gate named: sends above the stated list size wait for a
      named person's explicit release.
- [ ] Stop rules set: complaint, bounce and error thresholds pause
      the send; the person who can pause is reachable during send.
- [ ] Measurement ready: events live, read date set.
