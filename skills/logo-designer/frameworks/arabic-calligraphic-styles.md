# Framework: Arabic calligraphic styles for marks

Verified: 2026-12-11

## When to use

Use it to choose the hand behind an Arabic name or mark, and to say
what each hand costs at small size. The page names styles and their
traits for a designer's choice; it does not teach a calligrapher's
craft, and we have no calligrapher on staff. Never say a route is
"calligrapher approved" or checked by a native reader.

## The five hands

Naskh. A small, round script, among the earliest styles, used for
administrative documents and for copying books because it reads
easily [S20]. It is the style behind most screen text [S20]. Traits:
even stroke, open counters, clear dots. Suits advisory, legal, health,
education, anything that must be read small [judgment]. Small size:
the best of the five; keep dots round and spaced.

Kufic. An angular style, the oldest of the formal hands, used in early
manuscripts and for architectural decoration, with square, floriated
and knotted variants [S21]. Traits: straight strokes, right angles,
wide horizontals. Suits technology, finance, construction, modern
retail, because it pairs with geometric sans [judgment]. Small size:
good if the counters are kept open; square Kufic with tight knots
fails at 24 px [judgment]. A modern Kufic drawn for a mark is a
design, not the historical style: say so.

Thuluth. A curved, oblique, elegant cursive; one reading of the name
is that about a third of each letter slopes [S22]. Used for chapter
headings and for inscriptions in mosques [S22]. Traits: large curves,
long stems, rich overlaps. Suits heritage, institutions, awards,
display lockups [judgment]. Small size: weak; the overlaps close. Use
at display size or draw a simplified small form.

Diwani. A cursive from the early Ottoman court, used for decrees, in
two forms: the plain riqʿa Diwani and the dense, decorated jeli
Diwani [S23]. Its tightly joined letters make it hard to read and hard
to forge, and small samples are often judged more beautiful than large
ones [S23]. Suits hospitality, gifting, occasion, ceremony
[judgment]. Small size: poor for the jeli form; use it for display
and never for body wording. On an advisory firm it reads as a
restaurant [judgment, from the pairing framework].

Ruqʿah. A plain, quick handwriting style of short straight strokes and
simple curves, written on even lines, in everyday use and often on
signs [S24]. Suits delivery, creators, casual retail, services with a
friendly tone [judgment]. Small size: good, because it is simple;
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
