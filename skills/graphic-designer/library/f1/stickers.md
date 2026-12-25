# Stickers, emoji and messaging assets

Verified: 2026-12-13

When you need X, read from the line of Y:
- Sticker pack specification: "Specification".
- Drawing a pack that sells the brand: "Design".
- Animated stickers and weight: "Animated".
- Which kind of asset: "Choosing".

## When to use

Use when a brand makes stickers for WhatsApp or other messengers,
custom emoji for a community, GIF reactions or branded reaction
assets. Social posts are in `playbooks/social-carousel.md`; community
use is the social media manager's; consent and brand tone are in
`../../../compliance/SKILL.md`.

## Specification

WhatsApp sticker packs [S5115]:
- A pack holds 3 to 30 stickers.
- Each sticker is exactly 512 x 512 px.
- A static sticker is at most 100 KB; an animated one at most 500 KB.
- The tray icon is a static 96 x 96 px image of at most 50 KB.
- Stickers show on white, black, coloured and patterned chat
  backgrounds, so an edge must survive all of them.
Other messengers have their own limits; read the platform's page on
the day and add it to `../../../platform-specs/SKILL.md` (not verified here).

## Design

1. One idea per sticker: a feeling, a phrase, a greeting. Twelve
   stickers in a pack is a practical size [judgment].
2. Keep a character with a model sheet (`illustration.md`) so every
   sticker is on model; a mascot works better than a logo.
3. Outline: a 4 to 6 px white or brand-colour outline [judgment] with
   rounded joins, so it reads on any chat background.
4. Safe margin: keep art 16 to 24 px inside the 512 px edge so the
   outline and the shadow are not clipped [judgment].
5. Text in a sticker: short (one to three words), large, one
   language per sticker; check shaping and joining of Arabic letters
   (`arabic-type.md`) and write the phrase in the dialect the audience
   speaks (formal Arabic; a dialect only when the client asks).
6. Religious phrases (a blessing, "mashallah") are used with care;
   never on a sticker that could be sent as mockery or in a sale
   context [judgment] (`../../../uae-market/SKILL.md`).
7. Faces and likeness: only people with a written release
   (`photo-release.md`).
8. Export with transparency: WebP; check on the sizes and plain chat
   colours. Done when it passes the size limits and looks right on
   a white and a black chat.

## Animated

- Rule: fewer colours, short loops. A looping 1 second animation at
  30 frames a second (5ai) is a start [judgment].
- Start: design on 512 px, a limited palette, no gradients that band,
  no full-frame motion; export WebP and check weight; if over 500 KB
  cut length or colours before cutting size; never the rate.
- Depart when: the animation carries a joke that needs timing; then
  accept a longer loop and fewer colours.
- Trap: motion that never settles; the loop must end where it began.
- Reduced-motion users cannot be reached in a chat app; keep
  flashing to zero (`accessibility.md`).

## Choosing

- Brand mascot stickers: a customer-chat or a community of fans. Not a
  dry B2B brand; no one forwards a logo.
- Custom emoji (a small square, 128 px is common on community
  platforms) [unverified]: an internal or community culture, one
  emotion each. Not a replacement for text in an announcement.
- GIF reactions: a campaign or an event with a short loop; keep it
  under a few hundred KB.
- Branded Instagram or TikTok stickers (their effects and
  sticker tools): follow the platform's own spec and review.
- Printed stickers (physical): a different job: die lines, bleed 3 mm,
  vinyl; see `packaging-and-finishing.md`.

## Checks

- Read `scripts/asset-spec-check.mjs` for the size and weight limits.
- Sizes, weights, outline on a white and a black background, text
  spelled and shaped, release for any face, no third-party character or
  brand, a name and an author for the pack.
