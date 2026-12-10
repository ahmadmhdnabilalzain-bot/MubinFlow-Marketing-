# 12. Plan: lifecycle map for app members (screen: plan)

Producer: crm-email-specialist. Sign-off: account-manager; client
approves; the approved message flow becomes a standing release. Shape:
`lifecycle-map`. Rehearsal. Sends rely on the client's own accounts for
email, WhatsApp, SMS and push; the agency drafts and the client's
CRM Lead sends or grants a scoped sender. Counts are modelled.

## Scope

- Audience: Harbour Rewards members in the UAE. 142,000 dormant (no
  transaction in 120 days or more) and the active base (about 31,000 a
  month [assumed; client to confirm]). New downloads from the
  campaign.
- Goal: reactivate, onboard the relaunch, build the second visit and
  the habit, protect the brand in a crisis.
- Out of scope: Qatar, Kuwait, Bahrain flows (later); Saudi (another
  partner); transactional messages (receipts, order status), which the
  app owns.
- Consent rule: no message without a recorded opt-in for that channel
  and that purpose, with date and source. If the opt-in is not on
  record, the person is not messaged (the planning figure is 61 per cent
  of the dormant list [assumed]).

## Stages

1. Dormant: no transaction for 120 days or more.
2. Warm-up: told that something new is coming; no ask.
3. Relaunch: the app update and the points move over.
4. First return: the first transaction after the relaunch.
5. Second visit: within 30 days of the first.
6. Habit: 3 visits in 30 days.
7. At risk: gap more than 1.5 times the member's own median.
8. Lapsed again: 60 days of none after the habit.
Birthday and referral run across stages.

## Flows

F1 Warm-up (dormant, consented): three messages over 10 days: 1 April,
8 April and 15 April: "something is coming to the harbour", the new
app and the points will carry over; no price.
F2 Relaunch (all members): the day-of push at 09:00 on 29 April and an
email at 10:00; WhatsApp for those opted in to WhatsApp at 17:00.
F3 Welcome back (reactivated): after the first return: thanks, what
the points bought, the next small reward.
F4 First download (new): five-step onboarding: sign-up, link the old
ID, first order, first points, notifications choice.
F5 Second-visit nudge: day 7 and day 20 after the first return; skip if
a visit has happened.
F6 Habit: a calm weekly note on the 3-visit reward; no daily nudges.
F7 Win-back (at risk): one message, then a person-reviewed offer for
high-value members only.
F8 Birthday: a drink on the birthday; the client's rule; consent
checked; the date from the profile.
F9 Referral: both sides credited after the friend's first order;
a cap per member; abuse check.
Crisis flag: a level 3 or 4 stops all marketing sends within five
minutes (a lifecycle switch the CRM Lead holds); only service messages
continue. Restart by a person.

## Timing and frequency

- Marketing push: 07:30 to 21:00; email 08:00 to 20:00; WhatsApp 09:00
  to 21:00 for those who opted in, only inside the platform's own
  rules; SMS 09:00 to 18:00 under an AD- sender with a free stop
  (until a person confirms a wider window).
- Frequency caps: one marketing message a day across all channels;
  four a week; two a week in Ramadan; none in the first hour after a
  service failure.
- Not on Friday 12:30 to 14:00. Not in the minutes around the call to
  prayer for push. Eid al-Adha: one greeting only, after the
  announcement.
- Waves for F1 and F2: six waves of up to 7,000 on separate days to
  watch complaints, opt-outs and delivery, not one blast.

## Segments

- By state: dormant, active, new, at risk.
- By language setting (Arabic, English, other); Arabic-first members get
  Arabic first messages.
- By value: top 10 per cent by spend; the middle; the rest.
- By store: flagship radius (15 km) versus others.
- By channel consent: push, email, WhatsApp, SMS (each separate).
- Holdout: a random 10 per cent of consented dormant members are not
  messaged to measure the lift (07).

## Lead scoring

No "lead" in the sales sense. A member score: recency, frequency,
spend, app opens, response to the last message. Used for priority and
the win-back offer, never to refuse service. Scores are reviewed by a
person monthly. No score uses a protected trait.

## Channels and consent

- App push: the app's own permission; copy checked for length.
- Email: opt-in with proof; a link to unsubscribe; unsubscribe honoured
  at once and within 24 hours at most.
- WhatsApp: the client's business number; approved templates only,
  sent to numbers with a recorded opt-in (the repo's connector checks
  consent and the 24-hour window); the client's console approves the
  templates; conversation fees are the client's.
- SMS: only if the client wants it; the sender ID registered with the
  telecoms operators; AD- prefix; free stop reply.
- The telemarketing resolution and the telecom regulator's policy apply
  to marketing text messages and chat messages; the CRM Lead confirms
  the client's registration and the sender names before any send. This
  is guidance for a person, not a statement that the client complies.
- Data law: the regime is decided by the operating company's licence (01);
  the privacy notice of Harbour Rewards governs; this plan uses only
  what it allows. If the notice does not cover marketing by WhatsApp, no
  WhatsApp.

## Data and tracking

- Source of truth: the client's CRM or loyalty platform (not named; not
  connected to the product). The agency reads aggregate exports and
  sends through the client's own platform or the product's WhatsApp
  and email connectors on the client's accounts.
- Events needed: app install, first open, sign-up, link of old ID,
  transaction (store, time, spend), points earned and redeemed,
  message sent, delivered, opened, clicked, opted out.
- Reactivation: a transaction within 30 days of a message after 120
  days of none; counts by channel; with and without holdout.
- Metrics: delivery, opt-out rate (stop at 0.5 per cent a send), click,
  reactivation, second-visit rate, unsubscribes, complaints. The model:
  86,600 consented; base 10 per cent reactivated = 8,700; low 4,300;
  stretch 13,000.
- Reports: weekly in the opening fortnight; monthly; plus a one-page
  deliverability note.

## Not in place

- A loyalty platform or CRM connector (no HubSpot, Salesforce or the
  client's own system is wired).
- Live read of email and message performance beyond the connectors for
  email and WhatsApp.
- The member data sits with the client: the agency has none, so a
  segment cannot be built by the agents; the CRM Lead builds the
  segments from rules we write.

Blocked by: the CRM or loyalty platform's name and a named CRM Lead; the
consent counts by channel; the points rules; the sender registration.
