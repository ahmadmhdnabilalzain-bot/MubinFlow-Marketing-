# Questions: crm-email-specialist, unit E3 (UAE content rules)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### E3-Q1 (basic)
Which six plural categories does Arabic use for whole numbers, and which
category is 11?

Expected: zero, one, two, few, many, other. 11 is many (11 to 99).

File: library/e3/arabic-merge-fields.md

### E3-Q2 (basic)
Which category is 3 to 10 and what does 103 fall in?

Expected: Few; 103 to 110 is also few (n mod 100 from 3 to 10).

File: library/e3/arabic-merge-fields.md

### E3-Q3 (basic)
Why must a name token inside an Arabic sentence sit in a bdi element?

Expected: It isolates the text so a Latin name cannot pull neighbouring
  punctuation to the wrong side.

File: library/e3/arabic-merge-fields.md

### E3-Q4 (basic)
How many variants does each gendered Arabic line need, and which one is the
default for an empty field?

Expected: Three: feminine, masculine, neutral. Empty gets neutral, never
  masculine.

File: library/e3/arabic-merge-fields.md

### E3-Q5 (basic)
May a template add a title such as Mr or Ms from a gender field?

Expected: No. Titles are the person's own, typed by them or set by the
  client's sheet.

File: library/e3/arabic-merge-fields.md

### E3-Q6 (basic)
Which companion fields sit with preferred_language?

Expected: language_source, language_date and language_channel.

File: library/e3/language-preference.md

### E3-Q7 (basic)
May a phone country code set the stored language?

Expected: No. It may sit in a guess field used only for the first prompt.

File: library/e3/language-preference.md

### E3-Q8 (basic)
What are the four layers of the CRM send calendar?

Expected: Law and platform windows, public holidays, seasons and retail
  events, client moments.

File: library/e3/crm-calendar-uae.md

### E3-Q9 (basic)
What does the date-lock rule say?

Expected: Copy naming a day for a moving holiday is held until announced;
  before that write 'before Eid' with real cut-offs.

File: library/e3/crm-calendar-uae.md

### E3-Q10 (basic)
How many reply buttons can a WhatsApp interactive message carry, and how long
is a label?

Expected: Up to three buttons, label 20 characters [body 1,024].

File: library/e3/chatbot-voice-callback.md

### E3-Q11 (basic)
After how many misunderstood messages does a bot hand over?

Expected: Two fallbacks, then a person.

File: library/e3/chatbot-voice-callback.md

### E3-Q12 (basic)
What does the pack give a client who asks for a UAE open rate?

Expected: No table; the reason in one line and the client's own baseline sheet.

File: library/e3/uae-benchmarks.md

### E3-Q13 (basic)
What is the denominator for a baseline rate?

Expected: Delivered messages, not sent.

File: library/e3/uae-benchmarks.md

### E3-Q14 (basic)
Which field records why a rejected option was not used?

Expected: The why-not log on the build sheet: decision, chosen, option, why
  not, evidence, revisit.

File: library/e3/choosing-channel-and-flows.md

### E3-Q15 (expert)
A script renders 2 points as '2 نقطتان'. What is wrong and how is it caught?

Expected: The dual form takes no digit. merge-check tests n=2 against the two
  form; the template must write the noun alone.

File: library/e3/arabic-merge-fields.md

### E3-Q16 (expert)
Counts of 100 and 111 fall in which categories and why does it matter?

Expected: 100 is other, 111 is many (n mod 100 from 11 to 99). A rule 'n > 10'
  gives the wrong noun form for 100 to 102.

File: library/e3/arabic-merge-fields.md

### E3-Q17 (expert)
A form splits name on the first space and greets with the first word. Why does
it fail?

Expected: Names have varied order, several parts and word forms [S10101];
  store the name as typed and a separate greeting name with a fallback.

File: library/e3/arabic-merge-fields.md

### E3-Q18 (expert)
Why keep a folded copy of names for matching and never mail it?

Expected: Folding alef, yeh, teh marbuta and marks helps matching but changes
  the person's spelling.

File: library/e3/arabic-merge-fields.md

### E3-Q19 (expert)
The form says ar; the last three replies are English. What does the routing
rule do?

Expected: Send in the stored language, add the one-tap prompt, change the
  value only on a tap or an agent note.

File: library/e3/language-preference.md

### E3-Q20 (expert)
Why can a one-tap language question not go to someone with no consent for that
channel?

Expected: The question is itself a message; consent comes first. Use a channel
  they already agreed to.

File: library/e3/language-preference.md

### E3-Q21 (expert)
A 70 per cent unknown list: what is the repair order?

Expected: One-tap prompt to the engaged segment first, no bulk fill from
  names, track share known and prompt response.

File: library/e3/language-preference.md

### E3-Q22 (expert)
Eid is announced a day later than the estimate. What does the drill do?

Expected: Query date_locked messages, pause them, release the matching
  approved version, recheck cut-offs, confirm nothing went with the old date.

File: library/e3/crm-calendar-uae.md

### E3-Q23 (expert)
Why does a holiday morning suppress promotion but not service messages?

Expected: Promotion needs attention and many readers are away; service
  messages answer an action the person took.

File: library/e3/crm-calendar-uae.md

### E3-Q24 (expert)
Is a requested service callback inside the telemarketing rule?

Expected: Not settled in sources read; treat sales callbacks as calls under
  the window and ask the client's adviser.

File: library/e3/chatbot-voice-callback.md

### E3-Q25 (expert)
What does a business need before using WhatsApp business-initiated calls?

Expected: A Cloud API number with a daily messaging limit of at least 2,000
  unique recipients and the person's call permission [S10103][S10104].

File: library/e3/chatbot-voice-callback.md

### E3-Q26 (expert)
A vendor deck quotes a UAE email open rate. What do you ask for before citing
it?

Expected: Page, definition, sample, date and country. Opens are also
  unreliable after mail-privacy fetches.

File: library/e3/uae-benchmarks.md

### E3-Q27 (expert)
Why log language_channel?

Expected: A preference given on WhatsApp is not proof for email.

File: library/e3/language-preference.md

### E3-Q28 (selection)
A Sharjah grocer with 6,000 contacts and no gender field wants personalised
Arabic. Which approach and why not the others?

Expected: Neutral wording with three-variant lines kept for later; no
  inference from names; collect gender only with a stated reason at checkout.

File: library/e3/arabic-merge-fields.md

### E3-Q29 (selection)
A clinic wants a bot that answers treatment questions in free text. Which
design?

Expected: Reply buttons for hours, location and booking; clinical questions to
  the named physiotherapist. A free-text bot is not chosen because clinical
  claims need a person.

File: library/e3/chatbot-voice-callback.md

### E3-Q30 (selection)
A 20-chat-a-day bakery asks for an AI chatbot. Choose.

Expected: Human inbox with canned replies; a bot adds cost and risk for little
  saving.

File: library/e3/chatbot-voice-callback.md

### E3-Q31 (selection)
A client wants delivery-today alerts. Email, WhatsApp or SMS?

Expected: WhatsApp or SMS by consent and reach; email is poor for time-bound
  alerts. Choose the one with recorded consent.

File: library/e3/choosing-channel-and-flows.md

### E3-Q32 (selection)
A real estate client with 800 contacts asks for six flows at launch. What do
you build?

Expected: Lead reply and a nurture of 4 to 8 over weeks, then add a viewing
  reminder once the first has run 60 days with a report; not six at once.

File: library/e3/choosing-channel-and-flows.md

### E3-Q33 (selection)
A client wants a benchmark table for a proposal. What do you hand over?

Expected: The one-line reason and the baseline sheet with definitions; own
  baseline over platform averages or a purchased report with no UAE sample.

File: library/e3/uae-benchmarks.md

### E3-Q34 (selection)
A retailer takes part in a city shopping festival and a Ramadan campaign.
Which calendar build?

Expected: Four layers, two Eid versions, holiday suppression list and tags
  layer and date_locked; not a copied competitor slot.

File: library/e3/crm-calendar-uae.md

### E3-Q35 (selection)
Imported list, no sign-up form, no language values. Capture method?

Expected: One-tap prompt in the next permitted message; ask-on-form does not
  apply; name inference is not used.

File: library/e3/language-preference.md

