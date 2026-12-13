# Intent classes: what an item is before you answer it

## When to use

Use on every inbound comment, mention, message and review, before any
word is drafted. Class first, language second, platform third. Do not
classify by keyword alone: "refund" in praise ("no need for a refund,
lovely") and "great service" in sarcasm both fool a keyword. Read the
whole thread and the post it sits under.

## The classes

Each row: class, signals, handler, window. Handler: `machine` (inside
released reply rules only), `draft` (you write, the client releases),
`client` (the client contact decides), `AM` (account-manager).
Windows are set in [response windows](response-windows.md).

- **praise**: thanks, stars, emoji, "شكراً", "ممتاز". Handler machine
  or draft. 24 hours.
- **fact question**: hours, place, delivery area, what is in the box,
  answered by the dated FAQ. machine if the FAQ line is dated, else
  draft. 2 hours in duty hours.
- **price question**: "كم السعر؟", "price pls", "how much". Public price
  list only; anything else is a quote. draft. 2 hours.
- **buying intent**: "I want to book", "أبغى أحجز", "do you deliver to
  Al Ain tomorrow". Move to the booking route. draft. 1 hour.
- **complaint**: a failure of service or product, with a person who is
  worse off. Never machine. draft, then client if money, safety or a
  repeat customer. Acknowledge in 60 minutes.
- **emergency**: harm to a person or property happening now: a water
  leak, no cooling for an elderly person, a person unwell now. client
  by phone at once. 15 minutes, any hour. A reaction already over
  ("I had a rash last week") is a safety report: level 2, or level 3
  on a second report; see [escalation](escalation-speed.md).
- **suggestion**: "why not offer X". draft. 48 hours; goes to the
  weekly ideas list.
- **mention or tag**: the brand named in a story or post. machine for a
  like, draft for a reply. 24 hours; ask before reposting.
- **rumour or false claim**: a checkable statement about the client.
  client decides; AM if it names a law, a regulator or a person.
- **law, medical, tax or financial question or accusation**: refer;
  see [matters of law](matters-of-law.md). 4 hours to the person; a
  public line inside 60 minutes.
- **spam, scam, bot, impersonation**: links, "DM me for", copied
  comments, a fake account of the client. hide or report by rule.
- **abuse or troll**: insults, baiting. hide by rule; no argument.
- **threat, self-harm, child safety, press, regulator, lawyer**: stop
  public replies; AM at once, 15 minutes any hour.
- **competitor or promoter**: another business advertising. Hide by
  rule if it advertises; answer facts about our offer if it asks.
- **other language**: a language the rules do not cover; see
  [Arabic, English, mixed](arabic-english-mixed.md).

## Signals by language

- Arabic: "لم يصلني الطلب" (my order did not arrive) is a complaint;
  "هل يتوفر توصيل؟" (is delivery available?) is a fact question; "نصب"
  and "احتيال" (fraud) are accusations: law class, not complaint.
- Transliterated Arabic: "kam el se3r", "wen el location", "shukran":
  read as Arabic. Criticism is left; a routine class is answered in
  Arabic script from an approved line or in English as the brand sheet
  allows; a sensitive class needing an answer gets one English line
  with a phone offer
  ([Arabic, English, mixed](arabic-english-mixed.md), rule 2).
- Mixed: "Hi, ابغى order بكرة": class by the verb (order: buying
  intent), reply in the language the person led with.

## When the class is unclear

Two classes fit: take the higher-stakes one. A complaint that also
asks a question is a complaint. A question that names an illness is a
medical question. If still unclear after one read, mark "automated
check" and hand up: a wrong machine answer costs more than 30 minutes.

## Worked mini-example

Under a Rimal Roastery giveaway post: "Is this decaf? My wife is
pregnant, is it safe for her?" Looks like a fact question. It asks for
a health judgement: medical class. Public line: thanks, a named person
will message today; no yes or no. Log, hand to the client contact.

## Failure modes

- Praise that hides a complaint ("lovely coffee, shame it came
  broken"): reply to the harm, not the praise.
- Calling an accusation a complaint: "you are thieves" is law class;
  it needs the referral, not an apology that admits it.
- Over-classing into emergency: a rule that fires on "urgent" buries
  the real ones; keep emergency for harm to a person or property.
