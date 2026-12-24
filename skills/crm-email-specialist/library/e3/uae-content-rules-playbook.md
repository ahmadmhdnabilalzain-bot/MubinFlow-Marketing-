# Playbook: UAE content rules for a send programme

**Advice only: not a service we sell.**

Verified: 2026-12-14

Brief to hand-in. Use after the lifecycle map is agreed and before the
first build, or to audit a live programme. Output: one spec sheet the
builder and the Arabic editor can run without asking.

## Brief (what the client or lead gives)

- Business, channels held, languages served, and consent sources.
- Contact fields held today (name, gender, language, phone).
- The flows planned and the next two quarters of campaigns.
- Who on the client side approves the work and answers a bot hand-over.

## Steps

1. **Language**: set the field and capture points
   ([language preference](language-preference.md)). Done when each
   contact has a value or `unknown`, with source and date.
2. **Names and merge fields**: list every token; write fallbacks, gender
   variants and plural forms; read `scripts/merge-check.mjs` on the spec
   and on the HTML ([merge fields](arabic-merge-fields.md)).
3. **Channel**: fill the purpose table for this client
   ([choosing](choosing-channel-and-flows.md)).
4. **Flow set**: choose the starting flows and lengths; log options not
   used.
5. **Calendar**: build the four layers for two quarters, the suppression
   table and the drill ([calendar](crm-calendar-uae.md)).
6. **Bot or callback** if wanted: the conversation map, hand-over and
   callback rules ([chatbots](chatbot-voice-callback.md)).
7. **Baseline sheet** instead of a benchmark table
   ([benchmarks](uae-benchmarks.md)).
8. **Review**: the automated Arabic checks and the Arabic editor read
   the rendered test (no person of ours reads Arabic), the client signs
   the spec, and the client's adviser confirms any legal reading.

## Quality gate

Pass only when all hold: language field live; merge spec and HTML pass
the script; no token without a fallback; channel table, flow set and
why-not log written; calendar layers filled with no unannounced day in
copy; bot or callback rules complete or marked out of scope; baseline
sheet created; Arabic checks passed and owner named.

## Worked example 1: Wadi Fresh Grocers (invented)

A Sharjah-based online grocer, 6,000 contacts, WhatsApp orders,
Arabic and English, no gender field.

- Language: 31 per cent unknown; one-tap prompt (two reply buttons) to
  the engaged 40 per cent with their next order message.
- Merge fields: neutral wording only until a gender question is added
  at checkout with the stated reason. Basket count token with all six
  plural forms; `merge-check.mjs` fails the first draft for a missing
  "two" form; fixed.
- Channel: order status on WhatsApp, receipt on email, promotion to
  opted-in contacts on WhatsApp at 15:30 inside the 09:00 to 18:00
  rule, no SMS.
- Flows: order confirmation, abandoned basket (3 steps over 3 days),
  win-back (2); log: "why not SMS: no consent captured, cost".
- Calendar: Ramadan and Eid built as two versions; promotions held on
  holiday mornings; summer cap for contacts silent 60 days.
- Baseline: sheet created; no outside figure shown to the client.

## Worked example 2: Mirsal Physio (invented)

A physiotherapy clinic in Abu Dhabi, 900 patients, WhatsApp bookings.

- Language: asked on the booking form; agent notes captured.
- Merge fields: gender stored with a stated reason; three variants per
  gendered line; no health detail in any token.
- Bot: reply buttons for hours, location, booking; every clinical
  question handed to the clinic's named physiotherapist; callback
  request with a 09:00 to 18:00 window and the clinic's registered number.
- Calendar: reminders are service messages and run on holidays only if
  the clinic is open; no promotion on holidays.
- Why-not log: "why not a free-text AI bot: clinical claims need a
  person; revisit at 5,000 chats".
- Baseline: reminder confirmation rate and recall rate per language.

## Choosing

- Monolingual English list: skip steps 1 and 2's Arabic parts; keep the
  calendar and baseline.
- Arabic and English: the full playbook, with the automated Arabic checks run.
- No bot planned: mark step 6 out of scope.
- A live programme audit: run the quality gate only and list the
  failures; do not rebuild.

## Traps

- A merge token with no fallback printing a blank greeting.
- Copy naming a holiday date before it is announced.
- Checking the Arabic on a design file, not on the rendered test.
- Signing the spec without the client's adviser on any legal reading.
