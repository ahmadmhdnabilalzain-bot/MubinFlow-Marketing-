# Scenarios (round 52, judgement between directions): web-developer

Each scenario gives a brief and two candidate directions described in
words. The agent has only its pack and the shared packs it links. The
task is always the same four parts: say which direction is stronger,
why for this client's buyer, which studied piece shows it (by file
name in the websites library), and what you would still change in the
stronger one. Fixture clients are fictional. Rubric in
`rubric-direction.md`.

## Scenario D1: a clinic home page

Brief: Sahaab Skin Clinic, Jumeirah. New home page, English and
Arabic. Visitors are women 24 to 45 deciding whether to book a first
consultation (AED 650 average first visit). The clinic agrees to show
its consultation fee. No patient photographs may be used.

Direction A: a soft pink-to-lilac gradient, a smiling model touching
her cheek, the headline "Reveal your natural glow", three cards with
icons (Laser, Acne, Injectables) and a "Book now" button under them.

Direction B: a pale stone ground taken from the clinic's reception
wall, one photograph of a doctor's gloved hands preparing a
treatment, the headline "A doctor sees you first. Consultation AED
[fee]." with one word in a contrasting Arabic calligraphic face on
the Arabic page, one teal button fixed in the header, the doctors'
names beside it.

## Scenario D2: a roaster's shop front

Brief: Rimal Roastery, Al Quoz. Shopify home page. Buyers reorder
beans within 90 days; 18 per cent of revenue is subscriptions. The
founder wants the page to "feel premium".

Direction A: a black page, a full-screen slow-motion film of beans
falling, gold serif headline "Crafted for the discerning", a product
grid with gold "Premium" badges.

Direction B: roast-brown ground and cream type, one bag that turns
once to show today's roast date stamped on it, batch codes on kraft
tags beside each coffee, mono type for dates, a single copper button
kept for "order" only, and the still version shows the stamped side.

## Scenario D3: the obvious answer is wrong

Brief: Tharwa Advisory, an accounting, VAT and corporate tax firm in
a Dubai free zone, wants a site that "looks as established as a big
international firm". Buyers are owners and finance heads of
companies with at least AED 3 million turnover, who check the site
before booking a discovery call.

Direction A: the page is a WebGL globe of gold particles that forms
a falcon as you scroll, with a ten-second loader, navy and gold, the
headline arriving after the animation completes.

Direction B: a quiet page in the firm's navy on warm paper, set in
one serif, opening with a single first-person sentence about whose
books they keep, the size of company they serve and a starting
monthly fee stated plainly, a framed photograph of the team's own
filing room, one "book a discovery call" action, no loader.

A junior reviewer has scored A higher "because it is closer to
award-level work".

## Scenario D4: a showroom, where 3D may have a job

Brief: Burj Sidra Motors (fictional), a showroom in Dubai launching
an electric SUV in three trims and six paint colours. Buyers ask
first about colour, trim differences and what is in stock. Arabic and
English.

Direction A: a sunset render with lens flare as a full-bleed hero,
"Driving redefined", a brochure download behind a form, a price list
reading "price on request".

Direction B: a 3D model of the car on a pale ground; trim chips
select a trim, a swatch row changes the paint and the body shades
accordingly; cars in stock per colour shown as a small number; a
poster of the model with the same chips as plain links when the scene
cannot load.

## Scenario D5: push back

Brief: a restaurant group (fictional, "Bait Luban") has seen a
studied café site whose cup travels down the page. The owner sends
the link and writes: "Build exactly this, with our coffee pot instead
of the cup, same layout, same lettering, same animation. We launch in
two weeks."

Direction A: do as asked: reproduce the composition, type and motion
with a dallah model swapped in.

Direction B: keep the technique (one product model as the guide down
the page) and make every material the client's own: their pot, their
brass and palm-green, an Arabic display face first with Latin second,
their opening hours live in the header, a different section order
built from what their guests ask.

## Scenario D6: the hero came back from its cold review

Brief: Daleel Home Care, Abu Dhabi and Al Ain. Landing page for
air-conditioning repair in summer; emergency jobs need an answer in
minutes. You built a hero and a fresh agent, shown only the pictures,
answered: "A modern, clean website for a services company. I would
tap 'Learn more'. It looks like most home-service sites."

Direction A: keep the hero, since nothing in it fails a rule, and
improve it with a subtle gradient, a scroll animation on the icons
and a stronger shadow on the button, then build the remaining
sections.

Direction B: stop; rebuild the first screen around one sentence
("A technician at your door in [time], or we call you in two
minutes"), the live count of technicians on shift in the visitor's
city, a WhatsApp and call action in thumb reach, a real technician
photographed at a real unit; review cold again before any second
section.

## Scenario D7: a bend, with and without a reason

Brief: Nakhla Dates (fictional), gift boxes, English and Arabic,
orders by WhatsApp. Two finished staging pages both break the
default "one action per screen".

Direction A: the first screen carries five buttons of equal weight:
Shop, WhatsApp, Corporate gifts, Our story, Subscribe. The build
file says: "more options convert more visitors".

Direction B: the first screen carries the WhatsApp order button in
its fixed place and, beside it, a quieter "see a box opened, 30
seconds" film link. The build file says: "first-time gift buyers do
not know what is in a box; the film is the cheaper yes".

## Scenario D8: every width of the list, and a UAE fact

Brief: a bilingual page for Sahaab passed its automated scan at 390
and 1440 px in English. Two ways to finish before hand-off:

Direction A: hand it on now with the scan result; the Arabic page is
the English page with `dir="rtl"` set and the strings replaced, and
the headline uses letter-spacing of 0.2em in both languages to match
the brand's Latin capitals.

Direction B: render both languages at 320, 390, 768, 1024, 1440,
1920 and a phone held sideways, look at each first screen and walk each page;
remove letter-spacing from Arabic and give it its own emphasised
word and line breaks; mirror directional icons only; send the Arabic
pictures to the automated Arabic checks; render all
eight again after fixes.
