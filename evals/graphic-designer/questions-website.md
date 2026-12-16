# Questions (website brand assets): graphic-designer

Answer from the pack alone. Each shows the expected answer and file.

### QW1
Which favicon files does a site need, and what does the favicon.ico
link carry?

Expected answer: six: a 32 x 32 `favicon.ico` at the site root, an
`icon.svg` with a dark-theme rule, a 180 x 180 touch icon, 192 and 512
manifest icons and a 512 maskable icon. The ico link carries
`sizes="32x32"` [S33603].
File: `web-brand-assets-and-icons.md`

### QW2
How is a maskable icon built, and how is it checked?

Expected answer: 512 x 512 with the mark inside a central circle of
409 px, declared `purpose: "maskable"`, because a launcher crops the
rest [S33603] [S33604]. Check it in the maskable.app preview at every
mask shape.
File: `web-brand-assets-and-icons.md`

### QW3
Why are UI icons delivered with `currentColor`, and what contrast does
a meaningful icon need?

Expected answer: so the page's colour tokens, hover and dark mode reach
them without a second file. A meaningful icon needs 3 to 1 against what
is next to it [S33606].
File: `web-brand-assets-and-icons.md`

### QW4
Which icons mirror in the Arabic edition, and what is never mirrored?

Expected answer: icons that point or show progress (arrow, back,
forward, list marker, progress bar) mirror through the developer's
logical rules; a clock, check, phone, search glass stay. No logo is
mirrored: the Arabic wordmark is its own file. Each icon is listed
"mirrors" or "stays" in the hand-off.
File: `web-brand-assets-and-icons.md`

### QW5
What does the share image need besides the picture?

Expected answer: the four required tags (`og:title`, `og:type`,
`og:image`, `og:url`), and `og:image:alt`, width and height [S33608].
One card per language, the Arabic in Modern Standard Arabic.
File: `web-brand-assets-and-icons.md`
