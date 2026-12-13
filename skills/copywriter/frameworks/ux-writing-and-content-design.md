# UX writing and content design with designers

Verified: 2026-12-10

Use when words sit inside a flow or a layout, not on their own: a
website or app structure, a booking or checkout flow, a form, a
confirmation, an error, a menu. Skip for a single caption or ad. The
page-level playbook is [landing pages](../playbooks/landing-page-copy.md);
the small-words rules are in
[readability and microcopy](readability-scanning-microcopy.md). This
file is how you work beside the Graphic Designer and the Web Developer
so structure, hierarchy and microcopy are decided together.

UX writing is writing information that fits people's contexts, needs
and behaviour; it uses words where a designer uses pixels, and it is
often skipped or rushed [S101].

## Order of work

1. **Read the flow, not the page.** Take the `landing-page-spec`, the
   wireframes or the screen list. For each screen write one line:
   who is here, what they just did, what they need next. Done when
   every screen has a "next step" line.
2. **Make a content inventory.** List every text element on the
   screens: heading, body, label, button, helper, error, empty state,
   confirmation, email subject, notification. One row each, with a
   key (`quote.phone.error.format`). Done when each element has a
   key and an owner (you, the client, the system).
3. **Set the hierarchy with the designer.** Per screen: the one
   message, the one action, the proof. Rank elements 1 to 3; agree
   what the eye meets first. Scanning is the default read
   ([readability](readability-scanning-microcopy.md), [S56]); a
   heading that fails alone is rewritten. Done when the designer
   confirms the ranking against the visual weight.
4. **Write in the right voice for the moment.** A button is plain and
   exact; an error is calm; a confirmation may be warm. The voice
   guide sets the traits; the screen sets the volume. Marketing
   boldness stops at the form.
5. **Write the whole string, with its states.** For every key: the
   default, the error, the empty, the loading, the success, the
   disabled reason. Done when no state is left for a developer to
   invent.
6. **Write for both languages in the string table.** One row per key,
   English and Arabic side by side, never one translated from the
   other without review ([transcreation](localisation-transcreation.md)).
   Mark variables ({name}, {count}, {date}) and what each holds.
7. **Review with the designer in the design file.** The designer drops
   the text into the frames; you read it in place, at the real size,
   in both directions. Done when each frame reads correctly in
   English left to right and in Arabic right to left, with no
   clipped, wrapped or reversed text.
8. **Test with five readers, or hand to the CRO Specialist.** A quick
   check: five people from the audience read the screen and say what
   to do next, in their own words. Where the agent cannot run the
   session, write the three questions for the client to put to their users.

## Rules for the common strings [S31][S32]

- **Buttons**: a verb plus the result, two to four words ("Get my
  quote"); one name per action across the flow.
- **Errors**: near the field, say what went wrong and what to do, keep
  what was typed, no codes, no blame. Write each error for both
  languages and both input forms (Arabic-Indic digits typed in a phone
  field is a common failure; accept or explain).
- **Confirmation**: what happened, what happens next, when, and how to
  reach a person. Promise only what operations can keep.
- **Empty state**: say why it is empty and the first action.
- **Menus and labels**: the customer's word, not the internal term
  ([voice of customer](voice-of-customer.md)).
- **Links**: the link text says where it goes ("See laser prices"),
  never "click here" [S53].

## Arabic and Gulf points that change the string table

1. **Length**: Arabic text often needs more width and height than
   English [S69][S74]. Give the designer both strings before layout.
2. **Gender**: a UI that says "you" needs the address chosen once
   ([address and gender](arabic-address-gender.md)); for a mixed
   audience prefer nouns and neutral forms ("تم الحجز" for "booked").
3. **Plurals**: Arabic has six cardinal forms: zero, one, two, few
   (3 to 10), many (11 to 99) and other (100 and over, and
   fractions) [S143]. English needs two. Write each counted string as
   its own keys per form, with the number as a variable:
   `plan.left.one` "دفعة واحدة متبقية", `.two` "دفعتان متبقيتان",
   `.few` "{n} دفعات متبقية", `.many` "{n} دفعة متبقية". Where the
   developer cannot use plural rules, use a neutral line ("الدفعات
   المتبقية: 3").
4. **Numbers and dates**: one digit family in a piece ([S73]); dates
   in the form the audience reads; times in the client's time zone,
   Gulf time, and named.
5. **Direction**: set direction per block; brand names and numbers
   inside Arabic can reverse ([Arabic craft](arabic-craft.md)).
6. **Names and addresses**: ask the client whether the booking
   system takes names in Arabic script, Latin script or both, and say
   which in the field's helper line.

## Money, reminders, states and direction

1. **Cost before commitment.** For any paid or credit flow, the
   fee sits where the choice is made, in the same size as the benefit,
   and again on the confirmation; the terms hold the detail, never the
   only mention. Say "No interest. A late fee of AED 29 applies" not
   "no fees" ([instalment copy](../playbooks/fintech-instalment-copy.md)).
2. **Shame-free reminders.** The sentence is about the payment, not the
   person: date, amount, consequence in numbers, a route to pay, a
   route to ask for help. Test: no adjective describes the reader
   ("overdue", "careless", "failed"); one sentence gives the reason a
   fee exists [judgment].
3. **Every string has its states.** Table columns: key, frame, limit
   (characters, both languages), default, error, empty, loading,
   success, disabled reason, plural forms. A failed payment string
   says what happened, the amount and the next step; never a code.
4. **Direction and digits.** Digits run left to right inside right-to-left
   text and bind to the words around them, so a number next to a Latin
   name or a currency can reorder [S144]. Rules: pick one numeral family
   per product (Western digits for money and phone fields is the common
   choice [judgment]) and state it; isolate a Latin brand or a number
   run in an Arabic string (`dir="auto"` or a bidi isolate on the
   variable) [S144]; test each string with the longest and the
   shortest value, a negative number and a currency.
5. **Brand words.** Keep the brand name in Latin; write the product
   ideas in Arabic words ("ادفع لاحقاً"), not the English sounds in
   Arabic letters.

## Tools and how this agent gets the same result

- **Figma, Sketch or Penpot** (a senior opens the frame and edits in
  place): the agent cannot open the file. It works from the exported
  frame list or the wireframe spec and returns the string table keyed
  to frame names; the designer places the text. Say so in the
  hand-off.
- **Google Sheets or a table in the copy-deliverable**: the string
  table. The agent writes it as Markdown; the client or developer
  imports it.
- **Content inventories from a live site**: a crawl export (a tool
  such as Screaming Frog, run by a person or the SEO Specialist) is
  read as data; the agent writes the rows of the inventory from it.
- **Readability checkers** (see [tools](../tools.md)): a smoke alarm,
  not a score to hit.

## Failure modes

- Dummy text approved: the layout works only with the dummy text.
- Hierarchy decided after the words: a long heading breaks the hero.
- English-first strings: the Arabic overflows the button.
- Three names for one action across the flow.
- A confirmation that promises a time nobody keeps.
- Errors that blame ("You entered an invalid number").
- Gender in strings left to the developer's default.

## Worked example (Daleel Home Care quote form)

Flow: ad, landing page, quote form, confirmation, WhatsApp follow-up.

- Inventory (extract): `quote.cta` "Get my quote" / "طلب عرض
  السعر"; `quote.phone.label`; `quote.phone.error.format` "Phone
  number needs 8 digits after 05, for example 0501234567";
  `quote.confirm.body` "We call to confirm a two-hour window. Our
  dispatcher rings, and nobody else does."
- Hierarchy with the designer: heading ranks 1 (the promise: a
  two-hour window), button 2, the phone reason line 3.
- Arabic: the button is a verbal noun ("طلب عرض السعر", a request for
  a quote), not an imperative: "احصل على" is a masculine imperative and
  would address a woman wrongly. Customers include households and
  landlords, so no address form is needed. A UAE mobile written 05X XXX
  XXXX has 8 digits after "05". Marked for the attested-usage check,
  with the error line.
- Hand-off: string table keyed to the frame names; open item: whether
  the form accepts Arabic-Indic digits, for the Web Developer.
