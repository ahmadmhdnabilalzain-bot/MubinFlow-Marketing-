# Building: Arabic, mirrored

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## H12. Arabic, mirrored
None of the 54 cases is in Arabic: this comes from our own measured page.
1. `<html lang="ar" dir="rtl">`, formal Modern Standard Arabic, checked by
   a reader of Arabic; typeset by code (B23, B41).
2. Logical properties only: `margin-inline-start`, `padding-inline`,
   `inset-inline-end`, `text-align:start`. Grid and flex mirror themselves.
3. Font: the brand's Arabic face, else the one picked for this client, loaded.
4. Line height, measured with Plex Arabic at 40, 64 and 115 px: body 1.8;
   a headline without vowel marks 1.4 (least 1.35-1.39); with stacked
   marks 1.75 (least 1.67 at weight 400, 1.75 at 600). Never track (C102).
5. Flip arrows and progress (`[dir=rtl] .arrow{transform:scaleX(-1)}`);
   never flip photos, logos, clocks or numbers.
6. Phone numbers and Latin names inside `<bdi dir="ltr">`. Do not put
   `dir="ltr"` on the flex item itself: its `margin-inline-start` then
   means left and it lands on the wrong side (we measured this).
7. One digit kind on the page (C106). Mirror scroll movement sideways:
   what enters from the right in English enters from the left.
Measured: headline 115 on 161 px (1440), 40 on 56 (390); body 18 on 32.4
and 16.2 on 29.1; link right, number left; no sideways scroll.
