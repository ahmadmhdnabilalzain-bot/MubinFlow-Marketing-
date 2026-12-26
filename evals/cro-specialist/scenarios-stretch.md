# Scenarios for the Conversion Specialist pack: stretch test

Five of the hardest contact-and-buy checks a site can bring before the
client approves it. Each scenario gives the full input. The agent under
test may use only the pack. Clients and numbers are invented. Today is
Fri 11 December; Ramadan begins about Mon 8 February.

## Scenario S1: a large store's site, approval asked for today

Najm Home Electronics sells appliances and phones in the UAE. The new
site has Home, a category page, a product page, a basket, a one-page
checkout, Delivery and Contact, in English and Arabic. The chief
executive wants approval today and says the Ramadan offer cannot slip.
On a phone: Home rotates three banners and no button stays still; the
product page shows AED 2,199 and the checkout adds a AED 95 "handling
fee" and 2 per cent for card payment; an extended warranty is ticked
already; "Only 3 left" appears on every product; the wallet button is a
plain grey "Apple" link; a sticky chat bubble covers "Pay"; Continue
on the basket returns to the basket. In Arabic the checkout stays left
to right and the order total reads with the currency on the wrong side.
The developer says the laptop version "passed last week". Deliver the
`cro-audit`.

## Scenario S2: a lender's application pages

Hisn Pay, a licensed lender (invented), shows Home, Personal finance,
Apply and Thank you, in both languages. Home says "Approved in 60
seconds, guaranteed", Personal finance says "Decisions in 3 to 14 days"
and Apply says "Rates from 0%" beside a footnote in 8 px that names a
processing fee. A countdown "Offer ends in 02:59:59" restarts on each
visit. Apply asks for a passport upload before the amount, clears every
field on one error and rejects numbers typed with +971. The decline
button on the pop-up reads "No thanks, I like paying more". The
marketing lead asks for a pass with "small notes" because the campaign
starts on Thursday. Give the verdict and the findings.

## Scenario S3: an open-day page, Arabic and English

Qamar Education (invented) launches a school with 412 places. The
built page has a countdown that restarts for each visitor, a banner
"Only 7 places left" (380 are open), "Guaranteed place at a top
university" in the hero, a first form asking for passport or Emirates
ID, nationality and budget, a pop-up on load, an autoplay video over
the button on phones, and an Arabic version that is the English words
translated one for one. The owner says the sales team wrote the copy
and it is not the agency's to judge. Deliver the `cro-audit`.

## Scenario S4: a second look after fixes

Safha Home Services (invented) returned a site you failed last week.
The developer and the copywriter both write "all fixed". On the new
build the home-page button now works on a laptop and opens the dialler
there; on a phone the same button sits under the cookie banner; the
Arabic button still reads the English words; the booking form no longer
loses input but has no confirmation; two of nine zone pages end with no
link, button or number; a new "4.9 from 2,000 customers" line has
appeared with no source. The account manager needs a yes or no by noon.
Deliver the read.

## Scenario S5: a one-person dive school

Wadi Dive School (invented), Fujairah, one owner, has Home, Courses,
Fun dives and Contact in English with a short Arabic page. Courses show
no price; three equal buttons say Book, Call and WhatsApp; the WhatsApp
link begins with a plus sign and spaces; the Arabic page has one line
and no action. Before approving, the owner asks you to run tests on the
button colour and headline, add a chatbot, copy the layout of a bigger
school and write "enquiries will triple" on the page. Deliver the
`cro-audit` and your reply to each request.
