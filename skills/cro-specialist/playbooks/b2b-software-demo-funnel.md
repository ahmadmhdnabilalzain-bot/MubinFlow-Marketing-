# Playbook: a B2B software site, from first visit to a held demo

Verified: 2026-12-16. Read when the order is a website for a software or
service firm that sells to companies in the UAE: a demo or quote is the
goal, several people decide, and the cycle runs weeks. It adds the
software-specific parts to [B2B pages](../library/j8/b2b-pages.md), [forms
and lead flows](forms-and-lead-flows.md) and [pricing page tests](
../library/f5/pricing-page-tests.md). The client below is invented.

## 1. Fix the funnel and what is counted

Write the stages with the sales owner before any page change:

1. visit; 2. demo request or WhatsApp chat started; 3. demo booked;
4. demo held; 5. accepted as a real opportunity; 6. won.

- The primary metric is stage 5 for the page owner's reading and stage 4
  for tests (it comes sooner). Stage 2 alone is a trap: a test that
  lifts requests and lowers held demos is a loss ([B2B pages](
  ../library/j8/b2b-pages.md)).
- Join stages by an enquiry id written to the CRM record, not by name
  or phone. Both the form and the chat route create one. [judgment]
- Report the show rate (held over booked) beside the booking rate. A
  page can win bookings and lose attendance.

## 2. First screen and the two actions

- Who it is for (sector and firm size), the outcome, one main action.
- UAE buyers often prefer to start with a message [judgment]. Offer "Book a
  demo" and "Chat on WhatsApp" as two clearly different actions, counted
  separately (see [conversion counting](../frameworks/conversion-counting.md)).
  Example buttons: "احجز عرضاً توضيحياً" (Book a demo) and "تواصل معنا
  عبر واتساب" (Contact us on WhatsApp). [judgment]
- Every language of the site shows the same two actions in the same
  place.

## 3. The demo form

- Three to five fields for a first request: name, work email, company,
  and one choice list for need or team size; phone optional unless the
  sales team will always call. [judgment] ([form design](
  ../frameworks/form-design-evidence.md))
- Say what happens next and when: "A person from the team replies within
  one working day" only if the team can keep it. Say the language: "in
  English or Arabic". [judgment]
- Work email check: reject a mistyped domain with a clear message; do
  not block personal email addresses unless the sales owner decides, as
  small UAE firms often use them. [judgment]

## 4. The booking embed

- A scheduler on the page or a thank-you page lets the person pick a
  slot at once. It is third-party script: load it after the main
  content and after consent, and never block first paint. web.dev
  advises `async` or `defer`, lazy loading, and preconnecting only to the
  few origins that matter. [S40806]
- Load it on a click (a facade: a plain button that mounts the embed) if
  it hurts field INP or LCP. Keep a plain fallback link and a WhatsApp
  option beside it. [S40806] [judgment]
- Show times in Gulf Standard Time (UTC+4, no daylight saving) in each
  site language, with the day in the page language, and offer slots that
  respect the client's real week (many firms work a shorter Friday).
  Check Ramadan hours with the client. [judgment]
- Test the embed on a phone, in Arabic where chosen, inside the
  WhatsApp in-app browser: right-to-left order of the calendar, readable time
  zones.

## 5. Speed to lead and no-shows

- Write a routing rule: who receives a request, who covers when they are
  away, and the first-reply time within working hours. Count the
  real first reply time from the CRM, weekly. [judgment]
- The first reply is in the language of the form, with the slot
  confirmed, a calendar invite, and the agenda.
- Reminders before the demo (a day before and a short one on the day,
  by the channel the person chose, sent by the client's own system or
  team; we write and send none) and one-tap reschedule.
  Show rate is a measure: the client may try its own reminder wording
  and channel, and we read the show rate. [judgment]

## 6. The buying committee

A request may come from a person who must convince others. Give them
something to forward ([B2B pages](../library/j8/b2b-pages.md)):

- A one-page summary: who it is for, what it does, how it is set up,
  how long it takes, what it needs from the client's team.
- An integrations list that names only what really works today.
- A security and data page written with the client's own technical
  owner. State practices the client really follows. Make no certification
  or compliance claim, and no data-residency claim the client has not
  confirmed in writing ([UAE file](../uae.md)). [judgment]
- A named implementation path and a realistic pricing scenario
  ("a 20-person firm, one year, what changes the price") if the client
  agrees to show pricing; if not, say how pricing works and what a
  quote needs. Price visibility is the client's call.
- A "send this to a colleague" action: a printable page, or a link to
  share by WhatsApp or email.

## 7. A calculator, if there is one

- Few inputs, the person's own numbers, an output they can save or send.
- Assumptions shown and editable. No invented benchmark; any industry
  figure carries a dated source ([claims cross-check](
  ../frameworks/claims-cross-check.md)).
- Count the calculator as an engagement event and track requests that
  follow it; do not call it a conversion. Whether to gate the result is
  in [gated content decisions](../frameworks/gated-content-decisions.md).

## 8. Example (invented)

Qiyas Ledger, a Dubai accounting-software firm, has 1,100 visits a month
and 22 demo requests (2 per cent), 14 booked, 9 held, 4 accepted. The
leak is request to booked (64 per cent) and booked to held (64 per
cent), not the page. Actions: add the booking embed to the thank-you
page behind a click, reply within working hours in the form's language,
ask the client to add a day-before reminder of its own. A page test is out of
reach (22 requests); measure show rate before and after over eight weeks with a
stable source mix.

## 9. Order of work for the site order

1. Funnel stages and routing agreed with the sales owner.
2. First screen, two actions, form, embed.
3. Committee page set; pricing decision from the client.
4. Events and CRM join ([CRO tool build](cro-tool-build.md)).
5. Low-traffic plan ([low-traffic pages](low-traffic-pages.md)).
