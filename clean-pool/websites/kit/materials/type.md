# Typefaces, English and Arabic: pick the pair that sounds like the client

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

The seat picks the face for each client (owner's ruling 5cu); a client's own
fonts come first. Two families at most: one Latin, one Arabic. All twelve
were set at 104 px beside 18 px, in both scripts, and looked at at 1440 and
390.

| For | Latin, weight | Arabic, weight, `size-adjust` | Says |
|---|---|---|---|
| perfume, oud | Cormorant 500 | Amiri 400, 142% | slow craft |
| majlis, incense | Marcellus 400 | Scheherazade 700, 142% | old house |
| tailoring | Bodoni Moda 600 | Markazi Text 600, 134% | made to measure |
| bakery, sweets | Fraunces 800 | Lemonada 600, 108% | warm |
| grill, restaurant | Young Serif 400 | Marhey 600, 115% | family table |
| juice, children | Baloo Bhaijaan 800 | the same family | cheerful |
| clinic | Figtree 600 | Zain 700, 115% | calm |
| contracting | Barlow Cond. 700 | Changa 700, 105% | built |
| cars, garage | Chakra Petch 700 | Kufam 800, 110% | machined |
| salon, beauty | Tenor Sans 400 | El Messiri 600, 122% | graceful |
| law, advice | Libre Caslon 700 | Noto Naskh 700, 122% | on record |
| interiors | Jost 300 | Vazirmatn 300, 105% | air |

Full family names: Cormorant Garamond, Scheherazade New, Baloo Bhaijaan 2,
Barlow Condensed, Libre Caslon Text, Noto Naskh Arabic. All OFL 1.1, the
copyright line read in each package's LICENSE; pinned as
`font:<name>@<version>` (`library.md`). Self-host.

How to choose: say in a few words what the client sounds like, set their own
headline in the two nearest rows, and look. Never pick by the trade alone.

- Body text stays at weight 400 (600 where a face starts there).
- Arabic at opening size needs room above the first line: line height 1.5
  and `padding-top: .5em` (Amiri's shadda was cut off without it).
- Jost at 300 is for large sizes; take 400 for body on a phone.

Also held, for a plain page: Inter with IBM Plex Sans Arabic or Noto Sans
Arabic, IBM Plex Sans, Manrope with Alexandria, Readex Pro, Instrument Sans
with Noto Kufi Arabic.

## The recipe we ran (the bakery pair, with the icon)

For another pair, change the files, family names, weights and `size-adjust`.

```html
<!doctype html><meta charset=utf-8>
<meta name=viewport content="width=device-width">
<style>
@font-face{font-family:Fraunces;font-weight:100 900;font-display:swap;
  src:url(fraunces.woff2)}
@font-face{font-family:Lemonada;font-weight:300 700;font-display:swap;
  size-adjust:108%;unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF;
  src:url(lemonada.woff2)}
body{margin:0;padding:24px;background:#f4f1ea;color:#1d1b18;
  font:400 1.125rem/1.55 Fraunces,Lemonada,serif}
[lang=ar]{line-height:1.8}
/* display size; the padding keeps high Arabic marks off the edge */
h1{font-size:clamp(2.75rem,8vw,6.5rem);font-weight:800;line-height:1.1;
  margin:0 0 16px;padding-top:.5em}
h1:lang(ar),[lang=ar] h1{font-weight:600;line-height:1.5}
p{max-width:46ch;margin:0 0 16px}
a{display:inline-flex;gap:8px;align-items:center;min-height:48px;
  padding:0 20px;border:1px solid;color:inherit;text-decoration:none}
a svg{width:24px;height:24px;stroke-width:1.5}
</style>
<h1>Fresh bread before seven</h1>
<p>We bake through the night and open at six. AED 25 a box.</p>
<a href="#"><!--brand-whatsapp.svg-->Order on WhatsApp</a>
<div lang=ar dir=rtl style="margin-top:32px">
<h1>خبز طازج قبل الساعة السابعة</h1>
<p>نخبز طوال الليل ونفتح الساعة السادسة.
العلبة بـ 25 درهماً.</p>
<a href="#"><!--brand-whatsapp.svg-->اطلب عبر واتساب</a></div>
```

Copy the two pinned font files beside the page as `fraunces.woff2`
(`fraunces-latin-wght-normal.woff2`) and `lemonada.woff2`
(`lemonada-arabic-wght-normal.woff2`). Put the icon's SVG where the comment
is (`icons.md`).

A button that carries both languages: stack two lines, each in its own
`lang` span; do not run them together on a phone.

`size-adjust` from the table and a 1.8 line height for body: at the same
size Arabic reads smaller than Latin. No letter spacing on Arabic, ever: it
breaks the joins.

Looks cheap: a thin weight in Arabic body text; a display serif used for
body; old-style figures in a price; one script clearly bigger than the other.
