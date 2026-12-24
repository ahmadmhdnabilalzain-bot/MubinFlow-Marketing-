# Questions D23: uae-market depth

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q1 (expert)
What happens to a price set in the new dirham symbol on a device whose font
lacks Unicode 18.0?

Expected: The sign is encoded as U+20C3 only from Unicode 18.0, so the device
  shows a blank box. Use the symbol only in outlined or font-embedded artwork;
  in live text use 'AED 120'.

File: money.md

### Q2 (selection)
A client wants dirham prices on a web page, an email and a printed brochure.
Which form for each, and why?

Expected: Web and email: 'AED 120', since text must survive any device.
  Brochure with controlled fonts: the symbol is allowed. Arabic copy: the
  amount then 'درهم'. One style per asset.

File: money.md

### Q3
What are the VAT registration thresholds the Federal Tax Authority publishes?

Expected: Mandatory above AED 375,000 of taxable supplies and imports (or
  expected within 30 days); voluntary above AED 187,500; the mandatory
  threshold does not apply to foreign businesses.

File: money.md

### Q4 (expert)
Why is a mobile prefix such as 055 not a reliable sign of the carrier?

Expected: Mobile number portability, launched by TDRA in 2013, lets a number
  move between operators; the prefix shows the first holder only. Never
  segment or route on it.

File: phone-numbers.md

### Q5 (selection)
A CRM import holds 0501234567 and +971501234567. What do you do before de-
duplicating?

Expected: Normalise both to E.164 (+971501234567), keep the original string,
  then match. Import the column as text so the leading 0 survives.

File: phone-numbers.md

### Q6
Which landline area codes should a regex not reject?

Expected: Codes 2, 3, 4, 6, 7 and 9 (8- or 9-digit numbers after +971), not
  only the 05X mobile range.

File: phone-numbers.md

### Q7 (expert)
Press forecasts for Eid al-Fitr 2027 give three or four days. What decides
which, and what does it do to a six-day break?

Expected: Whether Ramadan runs 29 or 30 days; a 30th day adds 12 March and
  with the weekend makes a six-day break. Plan on the estimate and confirm on
  the sighting.

File: planner-2027.md

### Q8 (selection)
A client wants a Q1 2027 launch for a non-Ramadan brand. When do you place it?

Expected: In January or after Eid (not 8 February to about 12 March), unless
  the brand has a Ramadan role.

File: planner-2027.md

### Q9
Is there an official 2027 holiday list for Islamic dates?

Expected: No official Cabinet list was found on 2026-12-14; the dates are
  forecasts subject to moon sighting.

File: calendar-moving.md

### Q10 (expert)
The Hijri New Year and the Prophet's Birthday were both moved in 2026. What
does that imply for a Saturday Prophet's Birthday in 2027?

Expected: The Cabinet may move it too, case by case; wait for the announcement
  before planning a moved day.

File: calendar-moving.md

### Q11 (selection)
A retailer asks to print 'Eid on 10 March' on outdoor. What do you advise?

Expected: Do not print a date: use a date-free 'Eid Mubarak' or digital media
  that can be edited, since the day depends on the sighting.

File: calendar-moving.md

### Q12 (expert)
What is the state of the federal Arabic language law, and how may it be used
in a plan?

Expected: It is a draft approved for drafting in 2026 with a feasibility
  study; no text exists, so no advertising rule rests on it. Advise the client
  to carry Arabic on public assets; he chooses (5bf).

File: languages.md

### Q13 (selection)
A tech launch targets English-reading professionals and a bank targets Emirati
families. Which language order each, when the client chose both?

Expected: Tech: English first with Arabic below. Bank: Arabic first with
  English alongside. The client chooses the languages of each order,
  websites too (5bf).

File: languages.md

### Q14
Name a case where a community language fits and a case where it does not.

Expected: Fits WhatsApp or video where replies can be staffed; not a fit for a
  static billboard, which carries the languages the client chose.

File: languages.md

### Q15 (expert)
Under CBUAE Circular 3 of 2023, what is a 'pay in 4' offer in advertising
terms?

Expected: A short-term credit product regulated by the Central Bank; the
  provider needs a Restricted Licence or a licensed partner, so name it and
  send the line to financial promotion review.

File: buying-behaviour.md

### Q16 (selection)
A new brand with first-time buyers asks about cash on delivery. What do you
propose?

Expected: Offer it with a cap on order value or a card deposit, and measure
  the refusal rate from the client's own data.

File: buying-behaviour.md

### Q17
Which share of cash on delivery should be quoted to a client?

Expected: None: no verified current share was found; test from the client's
  own order data.

File: buying-behaviour.md

### Q18 (expert)
What does the flag guide bar that makes a National Day cake or box design
risky?

Expected: Use on edibles and on disposable materials, and altering
  proportions; the flag is left out.

File: tone-imagery.md

### Q19 (selection)
A brief asks for an Emirati-dialect line on a mixed-audience ad. What do you
do?

Expected: Write formal Arabic unless the client asks for a dialect; never a
  generated Emirati voice in an ad.

File: tone-imagery.md

### Q20
Name two tone rules for Ramadan creative.

Expected: Communal and giving tone; no daytime food indulgence or party
  imagery; release social and email offers after iftar (SMS and WhatsApp
  stay inside 09:00 to 18:00).

File: tone-imagery.md

### Q21 (expert)
What rule applies to a Ramadan price on essential goods after the 2026
consumer-protection amendment?

Expected: Check the Ministry cap first; the amendment lets the minister set
  temporary prices and requires refund of any excess collected.

File: culture.md

### Q22 (selection)
A gym with no Ramadan role asks for a Ramadan campaign. What do you advise?

Expected: Stay quiet in daytime and publish useful content after iftar rather
  than a Ramadan offer.

File: culture.md

### Q23
Who may run a charity appeal for a client?

Expected: Only a licensed charity partner; individuals may not run fund-
  raising.

File: culture.md

### Q24 (expert)
Why is a reach figure for Snapchat in the UAE only a ceiling?

Expected: Platform ad reach is not monthly active users and can exceed
  population shares; use it to choose tests, not budget splits.

File: media-platforms.md
