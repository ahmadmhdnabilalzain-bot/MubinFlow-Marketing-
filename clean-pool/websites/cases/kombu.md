# Kombu, one flavour to a screen

## 1. What it is
https://www.kombudrinks.com/en/ is the shop of a kombucha maker. Drinkers
and retailers turn through four flavours, one screen each, read about one,
and add a case to the cart.
Seen live: our own desktop and phone walks, recorded and read in stills.

## 2. Why it is the standard
One idea: each flavour owns a colour, and changing flavour is the show.
- Price and "add to cart" are on the first screen, with no loader.
- The change is designed: words leave, the band bends, the can arrives.
- One colour per flavour runs through band, button and flavour page.

## 3. The pictures
In the store, listed in `pictures.json`: `kombu-1-visit.webp`,
`kombu-2-motion.webp`, `kombu-3-phone.webp`. Each shows its number and the
second of the walk.
| No. | Second | Look at |
|-----|--------|---------|
| 1-4 | desktop 3 to 30 | the four flavour screens, one layout |
| 5-6 | 61, 63.5 | raspberry's page; its panel rising over the can |
| 7-9 | 64.5 to 66 | claims, fruit grid, hand photo and counter |
| 10-11 | 111.6, 112 | "add to cart" as the fill drains to an outline |
| 12 | 117 | the cart panel, still loading |
| 13-18 | 7 to 9.2 | change: strawberry turns to cherry |
| 19-24 | 57.8 to 60.3 | change: home leaves, flavour page arrives |
| 25-30 | phone 3 to 24.5 | screen, swipe, menu dropping |

## 4. What happens, second by second
- 0 s: the strawberry screen is complete at once and then stays still.
- 7.0 to 9.0 s: one scroll step; a pale band enters at the left, words fade,
  bands bend and blend colour, cans slide, cherry's words fade in.
- About 30 s: the fourth flavour, raspberry.
- 58.1 s: "discover"; the screen slides up and away.
- 58.6 to 59.3 s: blank, with logo and cart only.
- 59.3 to 60.3 s: the flavour colour rises with can and name; three other
  flavour tiles slide in one after another.
- 63 to 66 s: a wavy panel rises over the can, then huge white claims, a
  fruit grid, a hand holding the can, "01/04" and the footer.
- 115 s: the cart panel slides in and says it is getting the cart ready.

## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Flavour change | scroll step | about 2 s | eases, then still | timed |
| Words out, words in | the change | about 0.6 s each | fade | timed |
| Home leaves | "discover" | about 0.5 s | quick | timed |
| Blank between pages | page change | about 0.7 s | still | timed |
| Colour page arrives | page change | about 0.75 s | soft end | timed |
| Button fill drains | hover | about 0.25 s | quick | timed |
| Cart panel | cart press | about 0.35 s | slides | timed |
| Menu drops (phone) | badge tap | about 0.7 s | eases | timed |
| Phone flavour swipe | swipe | about 1.9 s | eases | timed |
All timed from our recordings of the two walks.

## 6. Effects, and how each is made
- **Bending band.** The diagonal band waves as it travels, then lies flat.
  A short wave shader or filter on a flat shape.
- **Colour blend.** The band passes from red through brown and olive to
  green. A colour fade tied to the travel.
- **Can carousel.** Flat product photos slide past one another, the next one
  peeping at the edge. Cut-out photos on layers.
- **Fruit grid.** Cut-out fruit on white changes with the flavour. Photos.
- **Rising panel.** A page with a wavy top edge covers the can as you
  scroll. A masked layer.
- **Button roll.** The label rolls out and in while the fill drains. Plain
  styled elements.

## 7. Light, material, colour, type, layout
- Light: studio light on the cans with a soft shadow under each.
- Material: matte can photos, cut-out fruit, one styled hand photo.
- Colour: ground #f0f0f0 and white; bands #fe5759, #a0d780, #f8eb3c,
  #dc9dc7; a flavour page is wholly its band colour.
- Type: a brush script for flavour names, a light sans for text, very large
  thin figures. Sizes are page pixels at
  1920 wide: the name's tall letters about 113 px (10% of the height), text
  capitals 13 px (1.2%).
- Layout: can at the centre, words to its left, fruit on a white wedge to its
  right; margins about 45 px; logo top left, cart top right.

## 8. Pointer, sound, phone, load
- Pointer: the system pointer, a hand on controls.
- Sound: none.
- Phone: can centred under "01/04", price and button below, no name, text or
  fruit; the menu is one grey list that drops from the top.
- Load (study, not timed here): first picture
  0.6 to 1.6 s, load 1.7 to 2.7 s, about 5 MB; 60 frames a second.

## 9. Take this, go further, not ours
Take this:
- Give each product its own colour and hold it everywhere: it is remembered.
- Make the switch between products one designed motion: people switch again
  to see it.
- Show price and buy on the first screen: nothing to hunt for.
- Peep the next product at the edge: it invites a turn.
- Use the ingredients as ornament: taste is shown, not told.
Go further: keep the flavour name on the phone and let the cart open with
the can already in it.
Not ours:
- One scroll step moves a whole screen (B26).
- A home screen that sits still until touched (B25).
- A cart that never loads (B32).
- Very small text in pale grey (B11).
