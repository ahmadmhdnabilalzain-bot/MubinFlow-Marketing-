# Framework: Arabic calligraphic styles for marks

Verified: 2026-12-14

## When to use

Use it to choose the hand behind an Arabic name or mark, and to say
what each hand costs at small size. The page names styles and their
traits for a designer's choice; it does not teach a calligrapher's
craft, and we have no calligrapher on staff. Never say a route is
"calligrapher approved" or checked by a native reader.

## The five hands

Naskh. A small, round script, among the earliest styles, used for
administrative documents and for copying books because it reads
easily [S20][S19119]. It is the style behind most screen text [S20][S19119];
the W3C layout
requirements call it the default form of Arabic and the model for
most text type, from the end of the 10th century [S17305]. Traits:
even stroke, open counters, clear dots. Suits advisory, legal, health,
education, anything that must be read small [judgment]. Small size:
the best of the five; keep dots round and spaced.

Kufic. An angular style, the oldest of the formal hands, used in early
manuscripts and for architectural decoration, with square, floriated
and knotted variants [S21][judgment]. The W3C note warns that "Kufic" is
an umbrella for widely different hands, so name the variant
[S17305]. Traits: straight strokes, right angles,
wide horizontals. Suits technology, finance, construction, modern
retail, because it pairs with geometric sans [judgment]. Small size:
good if the counters are kept open; square Kufic with tight knots
fails at 24 px [judgment]. A modern Kufic drawn for a mark is a
design, not the historical style: say so.

Thuluth. A curved, oblique, elegant cursive; one reading of the name
is that about a third of each letter slopes [S22][judgment]; the W3C note
gives a different one, a pen a third the width of the older Tumar
pen, and dates it to the late 10th century [S17305]. Used for chapter
headings and for inscriptions in mosques [S22][judgment]. Traits: large curves,
long stems, rich overlaps. Suits heritage, institutions, awards,
display lockups [judgment]. Small size: weak; the overlaps close. Use
at display size or draw a simplified small form.

Diwani. A cursive from the early Ottoman court, used for decrees, in two forms:
the plain riqʿa Diwani and the dense, decorated jeli Diwani
[S23][judgment]. The W3C note
adds that its complexity was meant to stop forgery of court documents [S17305].
Its tightly joined letters make it hard to read and hard to forge, and small
samples are often judged more beautiful than large ones [S23][judgment]. Suits
hospitality, gifting, occasion, ceremony [judgment]. Small size: poor for the
jeli form; use it for display and never for body wording. On an advisory firm it
reads as a restaurant [judgment, from the pairing framework].

Ruqʿah. A plain, quick handwriting style of short straight strokes and
simple curves, written on even lines, in everyday use and often on
signs [S24][judgment]. Suits delivery, creators, casual retail, services with a
friendly tone [judgment]. The W3C note says it grew out of Diwani
in the 18th century as a quick hand, compact and dark, simple when
enlarged, and not the older Riqa' [S17305]. Small size: good, because it is
simple;
its tight spacing needs checking against the 16 px render.

## How

1. Match the hand to the brand's register and to the smallest use of
   the name. If the name must appear at 16 px, rule out Thuluth and
   Diwani for that form.
2. Name the hand in the route, with the reason in one line.
3. Check joins. Letters must join in the export: shape with
   `outlineText` in `packages/vector-kit` (harfbuzzjs) [S28][S25].
   Never join with a tatweel bar when a joining character is the
   cleaner tool; the W3C Arabic requirements prefer the zero width
   joiner [S25].
4. Decide on vowel marks: none in a mark unless the name is
   ambiguous; they add clutter at small sizes [judgment].
5. Keep Arabic emphasis out of bold and letter spacing: they are not
   usually used in Arabic typography, though the W3C text notes
   stretching for emphasis [S26][S25]. Choose another weight or
   stretch the joins instead [judgment].
6. Run the attested-usage check on the wording (`gulf-reader`).

## Stem against the Latin

One ratio: the Arabic stem to the Latin stem is 1 : 1, within 5 per
cent, measured at the mean stroke of the hand (a Naskh nib swells and
thins; take the middle). The Arabic body height to the Latin x-height
is a second ratio, 1.1 to 1.3; do not mix them [judgment].

## Quick choice table [judgment]

| Brand register          | First hand | Second hand |
| ----------------------- | ---------- | ----------- |
| Calm, expert, trusted   | Naskh      | Modern Kufic |
| Tech, finance, modern   | Kufic      | Naskh       |
| Heritage, institution   | Thuluth    | Naskh       |
| Occasion, hospitality   | Diwani     | Ruqʿah      |
| Casual, delivery, local | Ruqʿah     | Naskh       |
| Luxury, tailoring, fashion | Refined Naskh | Light modern Kufic |

## Worked mini-example

Tharwa Advisory (fictional): serif Latin and a calm register give
Naskh. A Diwani trial closes its counters at 24 px and reads festive,
so it is dropped; the small form uses the Naskh letters with the dots
enlarged by about a fifth [judgment].

## Failure modes

- Choosing the hand for beauty at 1000 px and failing at 24 px.
- Calling a modern geometric Arabic "Kufic" without saying it is a
  modern drawing.
- Joined forms broken by hand editing; rebuild from the shaped text.
- A hand borrowed from religious use for a secular brand without
  checking the register with the `gulf-reader` and the client.

## More the sources say, read 14 Dec 2026

- Calligraphy ("khatt", from line, design, construction) is tied to
  religion, architecture, art and craft; Kufic is the oldest form
  [S15207][S19119]. Choosing a hand therefore carries meaning: ask what the
  audience reads in it.
- The hands are written with a reed pen cut for the size: fine pens
  for small script, broad pens for large writing [S15207][S19119]. A hand
  designed for large writing does not simply scale down.
- Nastaliq is used mainly for Persian and leans down to the left
  [S15207][S19119]; it is not a UAE Arabic brand hand. Keep it out of routes
  for UAE clients unless the brief names a Persian-language audience.
- The W3C text describes the Kufic tradition as angular with small
  or closed counters and uniform spacing [S13409]: that is why a
  tight knotted Kufic fails at 24 px.

## Choosing

- Naskh: fits calm, expert, trusted brands and the smallest sizes.
  Near alternative, Ruqʿah: why not, it reads casual and suits only
  a friendly tone.
- Modern Kufic: fits tech, finance and construction, and any mark
  paired with a geometric sans. Not for heritage that expects curves.
- Thuluth-inspired: fits institutions, awards and display. Not for a
  mark that must live at 16 px.
- Diwani-inspired: fits ceremony and hospitality at display size.
  Not for an advisory brand or body wording.
- Ruqʿah: fits casual services and delivery. Not luxury.

Pick the hand by the smallest use first and the register second; a
beautiful hand that fails at 24 px is a hand for a poster, not a mark.

## More traps

- The hand chosen from a mood board of calligraphy art, not of
  working logos; art is drawn large on a page.
- A religious-use hand placed on a secular product without asking the
  client about the register.
- A Latin-first pair in which the Arabic hand has been chosen only to
  match the Latin's weight, not the brand's register.
