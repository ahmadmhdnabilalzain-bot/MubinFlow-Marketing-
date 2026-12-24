# Playbook: booking, enquiries, a blog and selling on a client's own site

Use when a small UAE business wants its own site to take bookings,
route enquiries to a person, publish posts, or sell. This playbook is
about the decisions around those four jobs. Field-level form build,
WhatsApp buttons and the checkout standard already exist in the pool:
`skills/web-developer/playbooks/forms-crm-whatsapp.md`,
`skills/web-developer/playbooks/whatsapp-lead-handoff.md`,
`skills/ecommerce/checkout.md` and `skills/ecommerce/payments.md`.
Read them for the build; read this for what to decide first.

Trigger: a brief that says book, appointment, enquiry form, contact us,
blog, news, articles, "sell online" or "add a shop".
Inputs: how the client takes work today, opening hours and days, the
languages, who answers, the tools the client already uses, the build
choice.
Languages: the client chooses them on the order. Where this file says
"both languages" or "English and Arabic", read: each language the
client chose. With one language, add no other.
Output: a one-page decision sheet per job, a test log, a `qa-report`.

Verified: 2026-12-20. Rules of thumb here are our judgement and carry
`[judgment]`; no platform limit or law is stated, so none needs a
source. Nothing here claims that a site meets any rule: the client's
own adviser checks that.

## 1. Choose the smallest job that works

Four jobs, in rising weight. Pick the lightest one the client's work
needs and say why the next one up is not needed yet.

1. **An enquiry** (a form or a message button): the visitor asks, a
   person replies. Fits services quoted case by case.
2. **A booking request** (the visitor proposes a slot, the client
   confirms): fits a clinic, salon, studio, workshop visit.
3. **A live booking** (the visitor takes a slot that is free): only
   when the client keeps one calendar that is always right.
4. **A sale** (cart, payment, delivery): only when the client holds
   stock, delivery and a refund process today.

Done when the decision sheet names the job, the person who owns it and
the reason the lighter job was not enough. [judgment]

## 2. Booking on a small UAE site

**Hours and the week.** Collect the client's real opening pattern: the
days, the hours, any midday break, and Friday. Private firms choose
their own week (see `skills/uae-market/working-week.md`), so a
Monday-to-Friday default is a guess; ask. Show the hours on the
booking page in plain text, in both languages, and list the days the
site will not offer a slot.

**Slots from the calendar, not from the page.** Offer only slots that
fit the hours above, with the service's length and a gap after it. A
slot the client cannot serve is a broken promise. Block public holidays
and the client's own closures in the calendar, and move them when the
moon-dependent dates are announced; the page must not hold them as
fixed text. [judgment]

**Ramadan.** Hours change (see the working-week file). Make a second
set of hours that can be switched on for a dated period, not edited by
hand each year. Done when a test booking made for a Ramadan date offers
only the Ramadan slots.

**Time zone.** The UAE keeps one zone all year, UTC+4, with no clock
change. Store each booking as an exact instant with the zone named and
show it as local time. A visitor abroad still sees the booking in UAE
time with the zone written beside it, for example "10:30, UAE time".
Done when a booking made from a phone set to another zone shows the
same UAE hour.

**The confirmation.** Send it at once, by the channel the visitor gave,
and keep it short. It carries: what was booked, the day and hour in
UAE time, the place with a map link, who to contact, how to change or
cancel, and what to bring. Write it in each language the client chose
(Arabic is Modern Standard unless they ask for a dialect). Do not send
a mixed paragraph; send the visitor's own language first and any
other beneath it.

**Change and cancel.** One link in the confirmation changes or cancels
the booking without a call. Say the client's own rule for late
cancelling in one sentence, as the client stated it. No fee is shown
or stored by us.

**Reminders.** One reminder before the slot, at the time the client
approves, only to a visitor who agreed to be contacted. A reminder by
WhatsApp needs the consent rule in
`skills/web-developer/playbooks/whatsapp-lead-handoff.md`.

**No-shows.** Count them for a month before adding any rule. A rule
the client cannot enforce hurts good customers. [judgment]

## 3. Forms that reach a CRM

The field list, controls, phone format and server outline are in
`skills/web-developer/playbooks/forms-crm-whatsapp.md`. What that file
leaves to the brief is who receives the enquiry and how fast.

1. **Name the owner.** One person per form, and one named stand-in. A
   form that goes to a shared inbox is read by nobody. Done when the
   decision sheet has two names.
2. **State the reply window in working hours.** "Within one working
   day" is honest when the client's week is known (section 2); "within
   an hour" is not, unless someone is on shift. Put the same window on
   the thank-you state, in both languages. [judgment]
3. **Acknowledge at once.** An automatic reply with the enquiry text
   echoed back, the reply window and a second way to reach the client.
4. **Route by one field.** Service, emirate or language, whichever
   the client's team is split by. More rules than that are not
   maintained. [judgment]
5. **Carry the source.** The hidden fields in the forms playbook arrive
   in the CRM as their own columns, not in a notes blob, so a report
   can group by them.
6. **Test with a real send.** Submit one enquiry in each language, from
   a phone and a desktop, and see it arrive where the owner works. A
   passing form test that never reached the CRM is not a pass.
7. **Make failure visible.** If the CRM call fails, the visitor still
   sees success only when the enquiry was saved somewhere readable (a
   queue or an email to the owner). Otherwise show a plain error with
   the client's phone number. Never a silent drop.

Consent is recorded as its own field with the wording shown and the
date. The client's adviser decides the wording; we keep the record.

## 4. A blog and its post workflow

A blog earns its place only if the client will publish for at least six
months. Say so at the start and offer a news page of dated notes if
that is the honest scale. [judgment]

**The workflow, one line per step.** Idea, owner, brief (one search
question the post answers, one reader, one next step), draft, a review
by the client for facts, an Arabic version or a decision not to have
one, images with alt text, publish, share, review in 30 days.

**Roles.** The client approves facts; we do not invent a claim, a
figure or a quote. A post that names a person or a customer carries
their written agreement on file.

**Language.** Either a full Arabic post with its own address, or no
Arabic version and no language switch on that post. A half-translated
post is worse than one language. The page tells the reader plainly if
only one language exists.

**The post page.** One heading, a date, the author's role, a summary
under the heading, and one clear next step at the end (book, enquire,
see the work). Related posts by topic, not by date.

**Calendar.** Plan around the client's real quiet and busy periods and
the UAE calendar, including Ramadan, Eid and the school terms; confirm
dates with the client each year, as several move. [judgment]

**What the platform must do.** Drafts that are not public, a later
publish time set in UAE time, an author field, a clean address that does
not change after publishing, a redirect when a post's address changes,
and a feed. Done when a draft is unreachable by its address and an
article set for later appears at the stated UAE hour.

**Search and answers.** How a post is written for search lives in the
SEO pack; here, only the hand-off: the brief names the question and the
page the post must link to.

## 5. Selling on the client's own site

Decide first whether the site should sell at all. Use
`skills/cro-specialist/frameworks/business-models-compared.md` for the
choice between enquiry, booking and shop. A shop is a stock, delivery
and refund business, not a page type.

**Ready checks before a build.** The client has products with their own
photographs; a stated delivery area in the UAE and who delivers; a
returns rule written by the client; a person who packs and a person who
answers; and the legal name and trade licence details the shop must
show, as the client's adviser states them. If any is missing, sell
through a marketplace or take enquiries instead, and say so.

**The pages, in order.** Category, product, cart, checkout, order
confirmation, order status. The checkout standard is
`skills/ecommerce/checkout.md`; the payment menu is
`skills/ecommerce/payments.md`. This playbook adds three site-level
rules:

1. **Guest first.** Buying must not need an account.
2. **Cash on delivery only if the client wants it and can run it.**
   It needs a person to collect and reconcile; do not switch it on
   because rivals have it. [judgment]
3. **The order message.** After payment, one message in the buyer's
   language with the order, the delivery window the client has
   promised and a way to ask. Nothing else is promised.

**Prices and tax.** Whatever the client sells at, we store no price of
our own in any file of ours and show none in samples. Display of tax
follows the client's adviser.

**Arabic.** Product names, sizes, delivery and returns pages exist in
both languages from the first launch; a shop in one language with an
Arabic checkout, or the reverse, loses the buyer at the last step.

**After launch.** The client places one real order from outside the
office, and the owner follows it to delivery before the shop is
announced. Done when the order, the message and the delivery record
agree.

## 6. Examples (invented, UAE)

These are samples for teaching; no client, no figure.

- **A dental clinic in Ajman.** A booking request, not a live
  booking: the front desk confirms within the hour of opening. Hours
  set for the working week and for Ramadan; confirmation in Arabic and
  English with a map link; one reminder with consent.
- **A cleaning company in Dubai.** An enquiry form routed by emirate to
  two coordinators; reply window "within one working day"; the source
  fields land as CRM columns.
- **A bakery in Ras Al Khaimah.** A shop with guest checkout, delivery
  to two emirates, and an order message in Arabic or English. Cash on
  delivery off at launch; the owner places the first real order.
- **A law-adjacent consultancy in Abu Dhabi.** A news page of dated
  notes rather than a blog; each note approved by the partner; no
  Arabic switch on notes that exist in English only.

## Fits and does not fit

Fits a small client with one site, one team and a clear job for the
site. Does not fit a client who wants several branches on one live
calendar or marketplace-scale selling: that is a platform choice, made
with the build lead before any page is drawn.

## Quality gate

- The decision sheet names the job, an owner, a stand-in and the reason
  a lighter job was not enough.
- Booking hours, Ramadan hours and closures come from the calendar,
  not from page text; a test booking in each shows the right slots.
- Every booking shows the UAE hour with the zone written beside it.
- The confirmation exists in both languages and a change or cancel link
  works.
- Each form has a named owner, a reply window in working hours, an
  acknowledgement, and a real test send that arrived in the CRM.
- A failed save is never shown as a success.
- A blog has a reason to exist, a workflow, and either a full Arabic
  version or none.
- A shop passes the ready checks, offers guest checkout, and the owner
  has followed one real order to delivery.
- No price, no client figure and no claim of compliance in any file.
