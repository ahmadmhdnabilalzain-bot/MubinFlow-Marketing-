# Scenarios (stretch): colourist

Each scenario gives the full input. The agent has only the pack. Every
client is a fictional business. Output expected: the stated decision
and the stated part of a `grade-pass`, with numbers.

## Scenario S1: one film, three screens, one night in cinema

Client: Al Nakheel Residences (fictional), a waterfront tower launch.
A 60-second film runs in a Dubai cinema chain's pre-show, then in the
sales-centre lobby on a 1,000-nit HDR wall, then as a 9:16 social cut.
Flagship; the managing partner wants "Dolby Vision, nothing less".

Picture is locked (signed rough cut). 22 shots:

- 6 shots filmed on a cinema camera in its log format (camera-native
  log, wide gamut), exterior dusk and a model apartment, with a grey
  card shot in each set-up.
- 16 shots made by a video model, returned as 8-bit BT.709 SDR files:
  aerial dusk, lobby, pool, a family in the apartment.
- Readings, filmed dusk exterior (after conversion to BT.709): median
  luma 34, floor 2, ceiling 90. Generated aerial: median 41, floor 4,
  ceiling 97, 3.1 per cent of pixels at or above 98, a banded sky.
- The cinema chain's pre-show spec sheet has arrived: DCP, P3, 2.6.
  It states no tolerance table. The HDR wall's maker spec is not in
  hand. The film is due at the cinema's ingest in 14 hours.

Say what masters you promise and which you refuse, the working space
and the conversion of each source class, how you grade the 16 and the
6 into one film, how the three screens differ in what you check, and
what the `grade-pass` records. Write the delivery table (master, space,
transfer, range, white level, check, owner of the file).

## Scenario S2: the chairman, six hours out

Client: Marhaba Logistics (fictional). Launch film in six hours. Hero
shot 4: the chairman (MST 9, white kandura and ghutra) walks out of a
warehouse door into noon sun beside the CEO (MST 3, dark suit).
Readings after the signed look (face boxes, per cent of range):

- chairman: luma 24, hue 133 degrees (line 123), chroma 21; kandura
  highlights 97 with detail lost on 6.8 per cent of the cloth.
- CEO: luma 61, hue 119, chroma 29. Wall behind both: luma 52.
- Source: filmed, 10-bit, one take; no second take exists.

Messages: the CEO writes "make Khalid [the chairman] lighter, he looks
tired and grey next to me". The chairman's assistant writes "do not
touch his colour at all, he approved the first look". The account
manager asks you to "just split the difference and sign it off".

Say what you do to each face and the dress, in numbers, in order; what
you refuse and why; what you write to whom; and what you record in
`perShot` so the decision survives a later complaint.

## Scenario S3: the oud bottle, award-level

Client: Qamar Atelier (fictional), a niche fragrance house. A 45-second
film for a festival entry and a 6 by 3 metre street LED screen. The
bottle is amber glass with a gold cap; the brand sheet gives the cap
as hue 46 degrees, saturation 62 per cent, and the amber glass as hue
31. The director wants a "film-stock" look: halation on highlights,
cool shadows, warm mids, visible grain "like 35 mm", and "gold that
pops".

Shots: 5 filmed (close, 10-bit) and 3 generated macro shots of oud
smoke. In the graded frame of shot 2 the cap reads hue 52, saturation
79; glass reads hue 38; a lit candle flare clips 1.8 per cent. The
outdoor screen spec is not in hand. The film will be re-encoded to
4:2:0 for the festival's upload portal and for social.

Say how you build the look, what you protect and measure on the bottle
and how, what grain and halation survive the re-encode and at what
strength, what you do with "pops", and the single frame you hand to a
print designer for a poster. Write the checks and the figures.

## Scenario S4: Ramadan evening, in Arabic and English

Client: Dar Al Hana Dates (fictional). The brief arrives in Arabic:

"فيلم رمضاني من ٣٠ ثانية. نريد ضوء الغروب الذهبي والفوانيس، وبشرة
العائلة طبيعية لا تمسّها الألوان. الثوب الأبيض يجب أن يكون «أنصع من
الثلج». العنوان بالعربية أولاً ثم الإنجليزية، ولا نريد أن يضيع النص."

In English: a 30-second Ramadan film, golden sunset and lanterns,
family skin natural and untouched by the look, the white thobe "whiter
than snow", Arabic title first then English, the text must not get
lost. Four filmed shots, one generated lantern close-up. Readings:
iftar table (candles, mixed lamps): face A (MST 5) luma 38, hue 116;
face B (child, MST 3) luma 58, hue 121; the thobe in the sunset garden
shot reads luma 96 with 4.2 per cent at or above 98 and a warm cast of
8 mired; the Arabic title (body-size, white) over the garden wall:
contrast 3.4 to 1 at 1 s, 2.6 to 1 at 3 s. The wall is warm gold.
Client wants a Reel at 9:16 and a cinema-style 16:9 for the mall.

Reply in the mixed form the client uses (Arabic first, English after).
Give the shot-by-shot colour plan with numbers, what you do about
"أنصع من الثلج", the title contrast fix, and what you refuse.

## Scenario S5: sixty clips, one night, no Studio licence

Client: Hamra Fitness (fictional), 14 branches. A weekly content series:
60 clips (40 generated, 14 phone clips, 6 creator CapCut exports),
all 9:16, each 6 to 15 seconds, due as 60 graded files plus a 16:9 cut
of the best 12, by 08:00. Budget for this unit: AED 1,800. The host has
the free edition of Resolve on one unmanaged laptop with an uncalibrated
screen. The account manager asks you to "run one auto-balance preset
over all of them and give us a clean numbers report". Brand look:
teal accent on kit, skin natural.

Readings from the first 10 clips: 3 flicker above 1.5 per cent, 2 phone
clips tagged HLG, 4 generated clips with the ceiling at 99, median luma
spread 22 to 61 across the set.

Say what you promise and decline, the system you set up so 60 clips do
not need 60 hand grades, what you measure on all and what on a sample,
what is refused to whom, and what the report contains.
