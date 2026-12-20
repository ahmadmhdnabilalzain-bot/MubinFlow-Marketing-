# Choosing fonts by register

Use when a brief names a sector or a feeling (luxury, food, tech,
government-style, playful, editorial) and you need the fonts, or when a
client's font choice fits the sector badly.

Map: the sector list from "Registers"; the tests from "Tests"; the fails
from "Fails".

Verified: 2026-12-14

## Registers

The family is fixed by the owner's font rule
(`docs/standards/ui-bans-2.md`, A5): Inter Display for English headings
of 20 px and above; Inter for body and labels; IBM Plex Sans Arabic for
Arabic; Roboto only for a government client that must follow the UAE
government design system. All are OFL 1.1 [S3], re-read 2026-12-14
[S20700] ([read](google-fonts-read.md)). A register changes weight,
tracking, leading and size, never the family. Numbers are judgment from
rendering [judgment].

- **Luxury, jewellery, fashion**: Inter Display weight 300 to 400 at 36
  px and up, tracking -0.02 em; capital labels +0.08 em. Arabic: IBM Plex
  Sans Arabic weight 400, no tracking. Leading 1.7 body. [judgment]
- **Restaurant, cafe, food**: Inter Display weight 500 for the name,
  Inter 400 for menu text; prices in tabular figures. Arabic: IBM Plex
  Sans Arabic 500 for the name, 400 for the menu.
- **Tech, SaaS, fintech**: Inter Display 500 to 600, tracking -0.03 em at
  40 px and up; Inter 400 body; tabular figures for every number.
  Arabic: IBM Plex Sans Arabic 500 for headings, 400 for UI. [judgment]
- **Government-style and public services** (the UAE government design
  system): Roboto only if the client must follow it; body 18 px, leading
  1.6, three sizes only. Arabic: IBM Plex Sans Arabic.
- **Playful, kids, snacks**: Inter Display 700 with a rounder feel from
  size and space, not from another family; body 18 px minimum, leading
  1.7. [judgment]
- **Editorial, magazine, long reading**: Inter 400 body at 18 to 20 px,
  measure 60 to 66 characters (Latin), 55 to 75 (Arabic); Inter Display
  for titles. Arabic body IBM Plex Sans Arabic 400.
- **Health and education**: Inter 400 body 18 px, contrast 7:1 where
  space allows; Arabic IBM Plex Sans Arabic 400. [judgment]
- **Real estate and lifestyle**: Inter Display 300 to 500 at large
  sizes, generous space; Arabic IBM Plex Sans Arabic.
- **Automotive, sport, delivery**: Inter Display 600 to 700 in sentence
  case; Arabic IBM Plex Sans Arabic 600. [judgment]
- **Retail and e-commerce**: Inter 400 to 500; prices in tabular
  figures; Arabic IBM Plex Sans Arabic.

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

When the register list and the brief disagree, the brief wins on weight,
size and tone; the family stays as the font rule says. [judgment]

- One pair for every page: Inter and IBM Plex Sans Arabic, which carry
  both scripts in one voice and keep the file budget small.
- The client's own font: use it only where the owner's font rule allows
  or the client owns the web and app licence and asks for it; show both
  on a phone before they choose.
- Variable against static files: variable fits a family used in three
  or more weights; static files fit one or two weights and are
  smaller. Measure the WOFF2 bytes before choosing.

Phone check for every pick: render the price, the phone number and the
longest Arabic word at 360 px; Arabic body is 16 px or larger with line
height 1.6 and no tracking.
