# Bilingual and crawlable rich sites: the page is HTML, the scene is a layer

Use when a 3D, scroll or motion-heavy page must be found by search, read by a
screen reader, and work in Arabic and English. It extends
[bilingual RTL pages](../../playbooks/bilingual-rtl-pages.md) and
[structured data and redirects](../../frameworks/structured-data-redirects.md)
to pages that carry a canvas; it does not repeat their hreflang rules.

Verified: 2026-12-13. Evidence: the 41-site teardown [S724], findings 10
and 11; Google's localised-versions guide [S725].

## 1. What the best sites left out

Of 41 sites, the server HTML declared Arabic alternates on 4 (one also
set right to left); none of the 11 studios or 6 3D showcases did. Two
sent a bare shell (4 KB and 12 KB, no heading) that needs script to show
anything; two had no `lang` on the root; 24 had JSON-LD; 33 showed an h1
once rendered. [S724] A UAE client whose page is fully readable in
both languages, with the scene on top, is ahead of the field.

## 2. The page is HTML first

- **Rule**: every word a visitor or a crawler needs is in the HTML the
  server sends: headings, text, prices, the call to action, the
  language links. The canvas is decoration or a view of that content.
- **Check, built and run** (Chromium 1.63, a local page): the raw
  fetch held the h1 and three alternate links; with JavaScript off the
  h1 and the poster in `<noscript>` still showed; the accessibility
  snapshot listed the heading and no canvas.

```html
<html lang="ar" dir="rtl">
<head>
  <link rel="alternate" hreflang="ar" href="https://example.ae/ar/">
  <link rel="alternate" hreflang="en" href="https://example.ae/en/">
  <link rel="alternate" hreflang="x-default" href="https://example.ae/en/">
</head>
<body>
  <main>
    <section class="hero">
      <canvas aria-hidden="true"></canvas>
      <div class="copy"> <h1>...</h1> <p>...</p> <a href="#enquiry">...</a>
      </div>
    </section>
  </main>
  <noscript><img src="poster.svg" alt="Configured bike, front view"></noscript>
</body>
</html>
```

(Write `ar` and `en`; a region (`ar-AE`, `en-AE`) only where the page
copy is written for the UAE alone. The `example.ae` addresses are placeholders,
and `x-default` points to
English only because the example is English-first; the rule for an
Arabic-first site is in the bilingual playbook, step 8.) Each language
version lists itself and all others, and `x-default` covers unmatched
languages. [S725]

- **Default**: server rendering or static prerendering for the page, the scene
  loaded by a client module after idle
  ([first frame](first-frame-and-gates.md)); framework choices in
  [headless and SPA](../../frameworks/headless-and-spa.md).
- **Depart when**: a page is a tool behind a login; then SEO is moot but
  keyboard and screen-reader rules stay.
- **Trap**: a script-only shell, as on two teardown sites; the work and
  the words are invisible to search and to anyone with script blocked.

## 3. Mirror the composition, not the model

Text sits at the inline start; the object belongs on the opposite side.
In a right-to-left page the object moves to the left. Built and run:
the helper returned -1.2 in an Arabic page and 1.2 after switching the
direction to left-to-right.

```js
export function placeAtInlineEnd(obj, offset = 1.2) {
  const rtl = getComputedStyle(document.documentElement).direction
    === 'rtl';
  obj.position.x = rtl ? -offset : offset;
  return obj.position.x;
}
```

- Never mirror the model itself (a bike's chain side, a car's driver
  seat, a logo, a clock face). Mirror where it sits and where the camera
  drifts.
- Scroll direction on horizontal sections follows the reading direction
  ([scene fallbacks and RTL](../../frameworks/scene-fallbacks-and-rtl.md)).
- Labels on parts are HTML positioned from projected points, so
  they shape and mirror as text. Arabic words that must be in the scene
  follow [fonts](../rich/fonts-arabic-english.md), section 5, and are
  repeated in HTML.

## 4. Language switch without a reload of the scene

- The scene is one instance; switching language changes the HTML text
  and the camera offset, not the model.
- The switch is a link to the other language's URL (crawlable), enhanced
  by a client swap that keeps the scene alive. **Trap**: a button that
  changes text with script and no URL; the second language does not
  exist for search.

## 5. Accessibility of a scene

- The canvas is `aria-hidden` and has an HTML twin: the same options as
  buttons, the same facts as text, the same price. Done when a keyboard
  completes the task with the canvas removed and the accessibility tree
  names every option; no screen reader is run.
- Reduced motion: the scene shows its end state and no auto-move
  ([first frame and gates](first-frame-and-gates.md)). Four teardown
  sites left more than 10 web animations running with the setting on.
  [S724][S711]
- Focus is never trapped in a canvas; Escape leaves any full-screen
  scene; controls have visible focus.
- Contrast and target sizes follow
  [accessibility AA](../../frameworks/accessibility-aa.md).

## 6. Fonts for both scripts

Arabic font files are large; load only the weights used, with the Latin and
Arabic files split by `unicode-range` so an English page does not pay for Arabic
([media and fonts](../../frameworks/media-and-fonts.md), "Arabic fonts"). One
site in the set declares an Arabic font face on its English home page; whether
it loads only when Arabic text appears was not checked. [S724]

## 7. Checks before launch

1. `curl` the page: headings, text and language links are present.
2. Open with JavaScript off: the poster, the text and the call to
   action work.
3. Read the accessibility snapshot: the canvas is absent, the options are
   named buttons.
4. Switch to Arabic: layout, scene composition and numbers are right;
   no text is drawn inside the canvas.
5. Search console and structured data tools show no hreflang error after launch
   ([structured data](../../frameworks/structured-data-redirects.md)).

## Fits and does not fit

HTML-first with a canvas layer fits any public page; it does not fit a logged-in
tool, where keyboard rules still hold. A language URL per version fits sites
that want search in both languages; a client swap alone does not.

## Choosing

- **Server render or static prerender, or a client shell**: server or
  prerender for every public page with a canvas; a client shell only
  for a tool behind a login, where search is moot but keyboard and
  screen-reader rules stay.
- **Separate language URLs, or a switcher on one URL**: separate URLs
  with `hreflang` lists on each, because a crawler cannot see a script
  toggle.
- **Object side in RTL**: mirror the composition (text at the inline
  start, object opposite), never the model.
- **Alt text, or `aria-hidden` for the canvas**: `aria-hidden` on the
  canvas, with the content in HTML and a described poster in
  `<noscript>`.
- **Does not fit**: a one-language campaign page with no search goal;
  keep `lang` correct and skip alternates.
- **Trap**: `x-default` pointing to a language the client does not
  serve.
