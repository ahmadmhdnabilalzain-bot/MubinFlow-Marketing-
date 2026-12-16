# Know the business: the business read

Every agent writes this read before any work for a client. With no
read on file, the agent does no client work and asks the account
manager for it. It is written once per client, then reused and
updated, never rewritten from nothing.

## When you need it

- First task for a client in your role: check the client file. If a
  read exists, check its date and its open fields, then work.
- No read, or a read older than the last change of offer, price,
  site or rival set: write or update it first.
- Work for a client in two sectors: one read, two category lines.

## The fields

Keep the whole read to one screen: about 20 lines, one line a field.

1. **Category.** Base and overlay playbook, chosen by
   [choosing a playbook](choosing-a-playbook.md): base from the
   revenue event, overlay from the regulator. Name both files.
2. **What is sold.** The offer in the client's own words, with its
   price band. Not the sector's label.
3. **To whom.** The buyer (who pays and decides) and the user (who
   lives with it); they differ in schools, B2B, FMCG and gifts.
4. **Revenue event and decision time.** The one event that ends the
   funnel (a booking, an order, a signed proposal) and how long the
   buyer takes to reach it.
5. **How the category's leaders present themselves.** What a visitor
   expects to see: the first screen, the proof, the price habit, the
   language and the tone. Three leaders, one line each.
6. **What the work must make true.** The one thing the buyer must
   believe or be able to do after meeting the work (book, trust a
   doctor, reorder, call).
7. **What would look wrong for the category.** Two or three things
   a buyer would find odd or distrust: a look, a claim, a channel.
8. **Open fields.** Each field not known, with the person asked.

## Where each answer comes from

- Fields 1 to 4: the intake (`client-brief`), the client's price
  list and the fixture or CRM numbers. The client's data beats the
  playbook.
- Field 3, buyer: the client's own words, then the sales log or
  reviews. Never infer a buyer from the sector label.
- Field 5: a rival scan done now: open the pages of three leaders the
  client's buyer also sees, with the page reader or a capture
  (`tools/web.mjs`, `tools/capture.mjs`), and note the date. A
  playbook line is a hypothesis until the scan confirms it.
- Field 6: the strategy or brief, restated as one sentence.
- Field 7: the sector file's creative section and compliance flags,
  checked against the client's own site.

## A field you do not know

Never guess it. Write `Not known:` and name who is asked. Send the
question to the account manager; the agent does not ask the client.
Work that depends on the field waits; work that does not goes on.
Mark a field `Assumed:` only when a senior in the role would
proceed on it and the cost of being wrong is small, and say what
would change it.

## Keeping it current

- One read per client, in the client file. The account manager owns
  it; any agent may propose a change.
- Update a field when the intake, the data or a rival scan changes
  it; add the date and the source beside the change.
- Re-scan the leaders at least every 90 days, and before any redesign
  or new campaign.

## Worked example: Sahaab Skin Clinic

Fixture client 1 in `docs/standards/fixture-clients.md`.

1. Category: base [healthcare and aesthetics](healthcare-aesthetics.md);
   no overlay. Revenue event: a booked consultation.
2. Sold: consultations, laser hair removal, acne and pigmentation
   programmes, injectables; first visit AED 650.
3. To whom: buyer and user are one person, women 24 to 45 in Dubai,
   a growing male laser segment; Arabic and English.
4. Event and time: a booked consultation, by phone or WhatsApp;
   decision days to weeks. Of bookings, 72 per cent attend and 48
   per cent of those buy a treatment.
5. Leaders (from the rival scan on the day of the work): expect a
   doctor-led first screen, licence and credentials, a booking
   button on a phone, reviews, and no promises of results. Record
   three actual pages here, with the date.
6. The work must make true: a doctor you can trust is easy to book.
7. Looks wrong: before-and-after pictures, outcome claims, a price
   shouted as a sale, an influencer face where Dr Reem should be.
8. Open: Not known: which treatments carry the highest margin (ask
   Faisal through the account manager).

## Worked example: Rimal Roastery

Fixture client 3.

1. Category: base [retail](retail-and-online-stores.md); overlay
   [food and delivery](food-and-delivery.md) for freshness and
   delivery. Revenue event: a paid order.
2. Sold: whole beans, capsules, drip bags, gear, a subscription;
   average order AED 138.
3. To whom: buyer is the home brewer or an office manager; the user
   may be a household or a team; gifting adds a third person.
4. Event and time: a checkout, minutes to days; 34 per cent reorder
   within 90 days; 28 per cent of orders are cash on delivery.
5. Leaders (from the rival scan): expect roast date and origin on
   pack pictures, tasting notes, a subscription offer, a clear
   delivery promise. Record three actual pages here, with the date.
6. The work must make true: this coffee arrives fresh and is worth
   reordering.
7. Looks wrong: stock photos of beans, a discount-led first screen,
   a vague freshness claim with no roast date.
8. Open: Not known: share of orders from gifting (ask Layla through
   the account manager).

Money rules for both are in `docs/standards/fixture-clients.md`.
