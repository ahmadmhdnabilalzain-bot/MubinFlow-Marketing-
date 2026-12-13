# Push notifications and in-app messages

Verified: 2026-12-10.

Use when planning, writing or auditing messages to installed users.
Email and WhatsApp flows are in the CRM pack; consent law is in
[compliance](../compliance/SKILL.md).

## Rules on the stores

- Apple guideline 4.5.4: push must not be required for the app to work
  and must not carry sensitive personal data; no promotions through
  push unless the person opted in through consent language in the
  app and there is an opt-out in the app. [S13]
- Apple guideline 4.5.3: no unsolicited messages through push. [S13]
- Android 13 (API 33) and later: a runtime permission,
  POST_NOTIFICATIONS, is required to show notifications; targeting
  Android 13 or higher is recommended. [S34]
- UAE telemarketing and message-timing rules sit in
  [compliance](../compliance/SKILL.md) (electronic marketing file);
  confirm whether the client treats push as marketing. [judgment]

## Ask for permission well

1. Do not ask on first launch. Show a value screen after the first
   success moment (first order placed, first booking). [judgment]
2. Use a pre-prompt of your own ("Get delivery updates?") and call the
   system prompt only after a yes; a refusal at the system prompt is
   hard to reverse. [judgment]
3. Ask separately for transactional and promotional messages; the
   second needs the explicit consent Apple requires. [S13]
4. Track opt-in rate by prompt version; record it as an event. [judgment]

## Message types (judgment)

- **Transactional** (order status, booking, payment): always on; the
  highest-value use. 
- **Lifecycle** (welcome, first-use hints, cart or basket reminder,
  win-back at 7, 14, 30 days).
- **Promotional** (offers, drops, in-app event starts).
- **In-app messages** (banners, modals, cards) shown while the app is
  open: use them for tips and offers to people who denied push.

## Cadence and timing

- Start with at most 2 promotional pushes a week and one lifecycle
  message a day; reduce if opt-outs exceed about 2 per cent of sends.
  [judgment]
- Local rhythm: Ramadan shifts activity to after iftar; weekend in the
  UAE is Saturday and Sunday ([uae-market](../uae-market/SKILL.md)
  working-week file). Send times for food and delivery cluster around
  meal times. [judgment]
- Write Arabic and English as separate copy; send by the language set
  in the app, not the phone region. [judgment]

## Test plan

Run one test at a time: hold out 10 per cent of eligible users with no
message for 4 weeks to measure real lift; compare 7-day retention and
purchases, not opens. [judgment]

## Failure modes

- Reading "delivered" as read; on Android and iOS delivery is not
  display.
- Silent pushes for uninstall detection counted as user messages
  ([attribution-partners](attribution-partners.md)). [S37][S38]
- Promotional push to people with no recorded consent. [S13]

WhatsApp platform changes are in compliance electronic-marketing.md,
section 6b.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
