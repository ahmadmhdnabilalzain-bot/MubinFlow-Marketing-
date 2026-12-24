# Playbook: push, in-app messages and chatbot scripts

Advice only: not a service we sell.

Verified: 2026-12-14

## Trigger

A brief asks for push notifications, in-app banners or modals, or the
script of a chatbot or WhatsApp assistant. Strings inside a product
flow stay in [UX writing](../../frameworks/ux-writing-and-content-design.md);
this file is for messages the brand starts and for conversations.

## Inputs

The event or trigger that sends it, the user's state (new, active,
lapsed), the permission the user gave, the quiet-hours rule from the
CRM pack, the claims log, and (for a bot) the intents list and the
human hand-off route.

## Steps: push and in-app

1. Write the trigger first: "when X happens, to people in state Y".
   A message without a trigger is a broadcast. Done when each message
   has a trigger and a stop condition.
2. One message, one fact, one step. A lock-screen shows only the first
   words, and how much shows depends on the phone and settings
   [judgment]; put the point in the first 40 characters or so.
3. Make the title the news and the body the step. Done when the title
   alone would justify the buzz.
4. Use the user's own data only where it is true and permitted
   ("Your order 4821 is out for delivery"), never to imply watching.
5. In-app: match the moment. A banner is for news, a modal only for a
   decision the user must make now, a tooltip for the next step.
   Done when no modal appears on first launch before value is shown.
6. Give an exit: the user can dismiss and can find the settings that
   stop it.
7. Write Arabic natively and test right-to-left truncation.

## Steps: chatbot script

1. List the intents (top ten from support logs or search terms), and
   for each the answer, the next question and the hand-off point.
2. Write the greeting to say what the bot can do and that it is a bot;
   never pose as a person.
3. Write answers short (one to three lines), a list of choices where
   the choices are few, and a free-text path where they are not.
4. Write the failure reply: "I did not catch that. You can pick one of
   these or type 'agent'." The bot never loops more than twice.
5. Write the hand-off: say what the person will receive, how long it
   takes only if it is kept, and pass the context so the user does not
   repeat. Done when the hand-off line and the route both exist.
6. Write each chosen language (5bf) as its own tree; do not auto-translate
   mid-chat; let the user switch language in one tap.
7. Test with ten real questions from support logs; log the misses.

## Choosing

- A time-bound event (delivery, expiry): push with a trigger.
- Education about a feature: in-app tooltip or tour, not push.
- A decision needing attention (consent, payment): modal.
- Repeated simple questions: bot with ten intents and a hand-off.
- Anything with a complaint, money in dispute or distress: human first.

Why not push for everything: permission is cheap to lose and hard to
win back; each message that is not worth a buzz costs the next one.

## Traps

- A push that is an ad dressed as a service alert.
- Urgency copy ("Last chance!") with no real deadline
  ([persuasion](../../frameworks/persuasion-and-manipulation.md)).
- A bot that answers regulated questions (money advice, health) beyond
  what the client's adviser approved.
- Bot jokes in a moment of complaint.

## Quality gate

- Each message: trigger, stop condition, first-40 test, exit.
- Bot: intent list, failure reply, hand-off, each chosen language (5bf),
  ten-question test logged.
- Claims checked ([claims check](../../checklists/claims-and-policy.md)).

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
