# Choosing fonts by register

Use when a brief names a sector or a feeling (luxury, food, tech,
government-style, playful, editorial) and you need the fonts, or when a
client's font choice fits the sector badly.

Map: the sector list from "Registers"; the tests from "Tests"; the fails
from "Fails".

Verified: 2026-12-14

## Registers

Each line: Arabic face and Latin face from the catalogue ([Arabic sans](
catalogue-arabic-sans.md), [Arabic display](
catalogue-arabic-display-serif.md), [Latin sans](catalogue-latin-sans.md),
[Latin serif](catalogue-latin-serif-display.md)), then the number to
set. All are OFL 1.1 [S3], re-read 2026-12-14 [S20700]
([read](google-fonts-read.md)). Picks are judgment from rendering
[judgment].

- **Luxury, jewellery, fashion**: Arabic Amiri, El Messiri (headings) with
  Noto Naskh Arabic for body; Latin Playfair Display, Cormorant Garamond
  or Bodoni Moda at 36 px and up. Body in a quiet sans. Tracking
  +0.08 em on capital labels. Leading 1.7 body.
- **Restaurant, café, food**: Arabic Aref Ruqaa or Rakkas for the
  restaurant name, Alexandria or Cairo for the menu; Latin Fraunces or
  Playfair for the name, DM Sans for menu text. Menu prices set in
  tabular figures.
- **Tech, SaaS, fintech**: Arabic Noto Kufi Arabic (headings), Cairo or
  IBM Plex Sans Arabic (UI); Latin Inter, Manrope or Space Grotesk.
  Mono for figures: JetBrains Mono or IBM Plex Mono.
- **Government-style and public services**: Arabic Noto Sans Arabic,
  Mada, Tajawal; Latin Public Sans or Source Sans 3. Body 18 px,
  leading 1.6, 3 sizes only, no decorative faces. The GOV.UK system
  sets default page width 1020 px [S53].
- **Playful, kids, snacks**: Arabic Lemonada, Reem Kufi Fun, Baloo
  Bhaijaan 2 or Playpen Sans Arabic; Latin Nunito Sans, Righteous or
  Pacifico for a logo word. Body 18 px minimum, leading 1.7.
- **Editorial, magazine, long reading**: Arabic Noto Naskh Arabic or
  Scheherazade New; Latin Source Serif 4, Newsreader or Literata. Body 18
  to 20 px, measure 60 to 66 characters (Latin), 55 to 75 (Arabic).
- **Health and education**: Arabic Readex Pro or Almarai; Latin Lexend
  or Figtree. Body 18 px, contrast 7:1 where space allows.
- **Real estate and lifestyle**: Arabic Alexandria or Fustat; Latin
  Plus Jakarta Sans or Instrument Sans; a serif only for headings.
- **Automotive, sport, delivery**: Arabic Changa, Kufam or Noto Kufi;
  Latin Barlow, Oswald or Bebas Neue (capitals only).
- **Retail and e-commerce**: Arabic Cairo or Rubik; Latin Poppins, DM
  Sans or Inter. Prices in tabular figures; sale banners may use Lalezar
  and Anton for one line.

## Tests

1. Does the pair carry the client's price, phone and 2027 date strings
   cleanly in both scripts (digits, bidi)? Render them.
2. Is the Arabic body readable at 16 px on a 360 px phone? Read the
   body lines and the smallest label.
3. Does the face carry the weights the page uses (check the catalogue
   line: Almarai has no 500; Tajawal is static)?
4. Is the file budget met (see [loading](
   ../type/variable-fonts-and-loading.md))?
5. Does the sector read from the type alone, with the logo hidden?
   Blur the page: luxury shows hairlines and space; food shows warmth
   and weight; tech shows even colour and a mono. [judgment]

## Fails

- Decorative Arabic faces (Vibes, Aref Ruqaa, Katibeh, Jomhuria) in
  body or navigation: a title face only, one to four words.
- Script faces (Pacifico, Great Vibes) for anything the customer must
  read and act on: prices, buttons, forms.
- A luxury Didone (Bodoni Moda, Playfair) below 18 px on a phone:
  hairlines disappear.
- Condensed capitals (Bebas Neue, Anton, Staatliches) for sentences, or
  for Arabic labels beside them: sizes will not match.
- Four or more families on a page, or three Arabic faces: pick one
  Arabic body face and one Arabic title face at most.
- A font picked because it is on the client's old print material:
  check the licence first ([licences](licences-in-practice.md)).

## Choosing

When the register list and the brief disagree, the brief wins; use the
list for the first candidate only. [judgment]

- One family that carries both scripts (Noto Sans and Noto Sans Arabic,
  IBM Plex Sans and IBM Plex Sans Arabic, Readex Pro, Cairo): fits
  product UI, forms and anything bilingual where one voice is
  wanted, and it halves the file budget. Does not fit a luxury or
  editorial brief, whose character needs a serif or display face.
- Two chosen faces (Arabic body and a Latin that matches its cap
  height): fits brand sites and campaigns. Needs the alef-to-cap
  test in [pairing](../type/arabic-latin-pairing.md); does not fit a
  project with no time to test both scripts.
- A display face for the name and a quiet sans for text: fits a
  restaurant, retail or luxury client. Keep the display face to four
  words or fewer; text in it fails.
- The client's own font: use it when they own the licence for web and
  app. If they hold only a print licence, propose the nearest
  catalogue match and show both on a phone before they choose.
- Variable against static files: variable fits a family used in three
  or more weights; static files fit one or two weights and are
  smaller. Measure the WOFF2 bytes before choosing.

Phone check for every pick: render the price, the phone number and the
longest Arabic word at 360 px; if the face cannot hold 16 px body there
with a readable counter, pick the next face.
