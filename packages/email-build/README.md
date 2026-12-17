# email-build

Emails as JSON that an agent writes, rendered to HTML that works in
the main mail apps, in English and in Arabic (right to left), with
colours from a `brand-kit` identity. **Sending stays off:** this
package never contacts a mail service; it returns a subject, HTML and a
plain-text twin.

Built on `@usewaypoint/email-builder` (MIT; see `NOTICE`).

## Use

```ts
import { renderEmail, checkEmail, failures } from "./src";
const r = renderEmail(spec, identity);   // { subject, lang, html, text }
const bad = failures(checkEmail(r));     // [] when every check passes
```

`spec` is `{ lang: "en" | "ar", subject, preheader?, blocks }`. Blocks:
`heading`, `text`, `button`, `image`, `divider`, `spacer`, `columns`
(2 or 3, leaf blocks inside) and `footer` (text plus an `unsubscribe`
link or `{{merge_tag}}`). Links must be https, mailto, tel or a merge
tag. Anything else is refused with the path of the fault.

## Premium blocks

`header` (brand, logo, optional light-on-dark logo, view-online link),
`hero` (full-width picture, eyebrow, headline, text, button), `feature`
(picture beside words, `flip` swaps sides), `stats` (2 or 3 figures),
`quote`, and a fuller `footer` (brand, text, links, unsubscribe). They
are table HTML with inline styles. Dark mode is one `<style>` block
(`prefers-color-scheme`) that `checkEmail` reads back to prove every
text colour holds 4.5:1; phones get a stacked layout under 520 px.
Pictures must be https; host them where the sending tool can reach
them. Samples: `lab/w-motion-email-visual/`.

## Right to left

`lang: "ar"` sets `lang="ar" dir="rtl"` on the document, makes
columns run right to left, and aligns by logical side: `start` is the
right edge in Arabic and the left in English, so one spec reads
correctly both ways. The type stack is Tahoma, Segoe UI, Geeza Pro,
Arial. Mail apps do not load web fonts, so brand fonts are not used.

## Brand tokens

`tokensFrom(identity)` reads primary and accent by role, the paper
colour as the backdrop and ink as text, and picks white or black on
each button for the higher contrast.

## Checks (`checkEmail`)

Size under Gmail's clipping point, language and direction, image alt
text, https images, no script, links, an unsubscribe link in the
footer, subject length and button contrast (4.5:1). They find what
breaks in mail apps; they do not certify anything. Mail apps were not
opened here: rendering in real clients stays untested.

## Tests

`pnpm test` renders fixtures and checks the HTML strings. No network.
