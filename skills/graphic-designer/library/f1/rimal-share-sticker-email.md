# Worked example: share image, sticker pack and email for Rimal Roastery

Verified: 2026-12-14

Client: Rimal Roastery (fictional fixture client). Job: a launch of a
cardamom-and-date seasonal blend, three assets from one look. Playbook:
[layout craft](layout-craft.md). Date of spec: 2026-12-13.

## Brief in one line

Make the seasonal blend easy to share and easy to reply to: a link
preview that reads in a WhatsApp chat list, a small sticker pack for
the customers who already chat with the roastery, and one email to the
6,100 addresses with consent on record.

## Choices and why not the others

Share image ([share images](share-image-matrix.md)):
- Chosen: the bag cut out on a flat brand-colour field with the blend
  name in Arabic and English, 72 px headline at 1200 x 630, centre-safe.
- Not a lifestyle photograph: at 120 px wide in a chat list the cup and
  the table become mud and the product is lost.
- Not a small logo only: the page is a launch, not the homepage.
- Check: the Arabic name is right aligned, the English left; at a 1:1
  crop no word is cut.

Sticker pack ([stickers](stickers.md)):
- Chosen: eight stickers of the roastery's cup-with-a-face mascot with a
  white 5 px outline, short phrases one language per sticker.
- Not a logo set: nobody forwards a logo; a mascot says "morning"
  and "thank you" for the customer.
- Not 30 stickers: a pack of eight is finished in two days and
  tested; more can follow after use is seen.
- Religious phrases omitted from the first pack; a greeting such as
  "good morning" is in Gulf Arabic, written by the Copywriter and
  checked by a native reader.
- Tray icon 96 x 96 px, the mascot's face.

Email ([email](email-design.md)):
- Chosen: one column at 600 px, hero image, three short lines, a
  button, a footer with unsubscribe; HTML kept lean.
- Not an image-only email: 62% of opens come from Apple Mail, which
  shows images by default, but a text-first message still reads when
  images are off or forwarded.
- Not a magazine layout: one offer, one button.
- Dark mode: a transparent PNG bag with a thin light edge, no white box
  behind the image.

## Spec check

The pack's script (`scripts/asset-spec-check.mjs`, ran 2026-12-13):
- Share image 1200 x 630 px, 168,000 bytes: passes, no warnings.
- Static sticker 512 x 512 px, 89,000 bytes: passes.
- Animated sticker 512 x 512 px, 430,000 bytes, `--animated`: passes
  (limit 500 KB).
- Tray icon 96 x 96 px, 31,000 bytes: passes.
- Email HTML 91,000 bytes: passes with a warning, over 80 KB; the team
  cut a second hero variant to get under it.

## Open items

- A person releases the email and the pack to the public channel
  (`../compliance/SKILL.md`).
- Platform limits for messengers other than WhatsApp are not
  confirmed here; check before building for them.

## Choosing

- This example fits: one launch, three assets from one look. It does
  not fit a multi-market send; the email list here has consent on
  record for UAE contacts.
- Share image: a flat field that reads in a chat list thumbnail. Not
  a busy photograph.
- Stickers: for customers who already chat with the brand. Not for
  cold lists.
- Email: consent on record first.

## Traps

- A share image cropped differently by each app.
- Stickers with text too small at chat size.
