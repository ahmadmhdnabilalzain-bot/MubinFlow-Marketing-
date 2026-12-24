# Typefaces, English and Arabic, and which pairs with which

B10 decides first: the client's own fonts; else Inter with IBM Plex Sans
Arabic. Two families at most. This page is for a client who has a face in
one script and needs its partner, or whose brand asks for another voice.

| Latin | Arabic | Voice |
|---|---|---|
| Inter | IBM Plex Sans Arabic | the default |
| IBM Plex Sans | IBM Plex Sans Arabic | one hand in both |
| Inter | Noto Sans Arabic | rounder Arabic, wider |
| Manrope | Alexandria | geometric; Arabic runs large |
| Readex Pro | Readex Pro | one family, friendly |
| Instrument Sans | Noto Kufi Arabic | square, shop sign |
| Fraunces | Noto Naskh Arabic | warm, bookish |

All OFL, pinned as `font:<name>@<version>` (`library.md`). Self-host.

## The recipe we ran (default pair, with the icon)

```html
<!doctype html><meta charset=utf-8>
<meta name=viewport content="width=device-width">
<style>
@font-face{font-family:Inter;font-weight:100 900;font-display:swap;
  src:url(inter.woff2)}
@font-face{font-family:PlexAr;font-weight:400;font-display:swap;
  size-adjust:110%;unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF;
  src:url(plex-400.woff2)}
@font-face{font-family:PlexAr;font-weight:600;font-display:swap;
  size-adjust:110%;unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF;
  src:url(plex-600.woff2)}
body{margin:0;padding:24px;background:#f4f1ea;color:#1d1b18;
  font:400 1.0625rem/1.55 Inter,PlexAr,sans-serif}
[lang=ar]{line-height:1.8}
h1{font-size:2rem;font-weight:600;line-height:1.3;margin:0 0 8px}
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

Copy the three pinned font files beside the page as `inter.woff2`,
`plex-400.woff2` and `plex-600.woff2`. Put the icon's SVG where the comment
is (`icons.md`).

A button that carries both languages: stack two lines, each in its own
`lang` span; do not run them together on a phone.

`size-adjust: 110%` and a 1.8 line height: at the same size Arabic reads
smaller than Latin. No letter spacing on Arabic, ever: it breaks the joins.

Looks cheap: a thin weight in Arabic body text; a display serif used for
body; old-style figures in a price; one script clearly bigger than the other.
