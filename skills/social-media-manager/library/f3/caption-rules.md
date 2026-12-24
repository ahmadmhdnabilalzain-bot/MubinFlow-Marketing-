# Caption rules: length, the cut, line breaks, language

Verified: 2026-12-13

Copy craft sits in the Copywriter's pack. This file holds the rules
that depend on the platform: how much fits, where the text is cut,
and how lines break.

## When to use, and when not

Use at every caption, before it goes to sign-off. Do not copy a limit
from here into a client promise: composers change. The check script
holds the table; re-check each limit in the composer on the day.

## Limits and cuts (starting table, re-check)

From two secondary compilations, [S5311], and the pack's own
[hooks file](../../frameworks/hooks.md) for the Instagram cut:

- **Instagram caption**: 2,200 characters; the feed cuts near the
  first 125 characters, so the promise sits there. [judgment]
- **LinkedIn post**: 3,000; about 210 show before "see more". [S5311]
- **X post**: 280; 25,000 with Premium. [S5306]
- **TikTok caption**: 2,200, the figure for our publishing route (API);
  a secondary page gives more in the app. [S5311]
- **YouTube title**: 100; description 5,000. [S5311]
- **Threads post**: 500 characters. [S5311]

The gate runs `skills/social-media-manager/scripts/caption-check.mjs` with
`--platform instagram --text "..."` to test a caption. It reports the
length, the characters before the cut, the hashtag count, and
whether the text mixes two languages in one block. Run here; see its
test.

## Rules: rule, start, depart, trap

1. **Cut rule.** The first line carries the promise and the first
   noun; never end the visible part mid-word. Start: write the
   caption backwards from the cut. Depart when the platform shows a
   preview card with the title: let the card carry the promise.
   Trap: a greeting before the point.
2. **Line-break rule.** One thought per line; blank lines separate
   thoughts; no more than 3 lines before the first break on a phone.
   Start: 3 to 5 short blocks. Depart when the caption is a
   quotation or a poem: keep the author's breaks. Trap: platform
   composers may strip double breaks; preview after scheduling.
3. **Hashtag rule.** Place after the text, 3 to 5, each one
   searchable; see [hashtags](../../frameworks/hashtags-and-keywords.md). Trap:
   a
   hashtag in the middle of an Arabic sentence breaks direction.
4. **Call-to-action rule.** One action; its address (link, DM word)
   is in the caption's last line, not the first. Trap: "link in
   bio" when the link was changed.
5. **Language rule.** Arabic and English are two captions in two
   blocks, each in its own direction, set by
   [bilingual posting](../../frameworks/bilingual-posting.md). Arabic digits and
   punctuation follow the Arabic editor's rule. Trap: pasting an
   English line into the middle of an Arabic block, which flips the
   punctuation.
6. **Emoji rule.** At most 2 to 3, never inside the first 3 words;
   a screen reader reads each one out. [judgment]
7. **Counting.** Counters differ: some count emoji as 2 and links as
   a fixed length. Count in the composer, not in a word processor.

## UAE notes

Prices, offers and sector claims follow the
[pre-publish checklist](../../checklists/pre-publish.md); a promotion
caption names its dates in one language style. Ramadan captions avoid
sale-shouting at the hours of fasting; see the
[calendar pair](../../examples/ramadan-eid-pairs-habbat.md).

## Choosing

- **Short caption (under the cut)** fits a strong video or image;
  not a post that must teach.
- **Long caption** fits saves, how-to and story; not a video where
  the viewer must hear the point first.
- **Caption on the image** fits a carousel cover; not an accessibility
  need unless alt text repeats it.
- **No caption** fits art-led brands; not a post needing a date, a
  price or a place.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Counted in the composer; cut checked on a phone; first line holds the
promise; one action; two languages in two blocks; claims cleared.
