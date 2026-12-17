# MarketingWhatsAppCard

A card that opens a chat with the first message ready.

Media, in `lab/w-component-library`:
- `covers/whatsapp-card-1440.webp`
- `covers/whatsapp-card-390.webp`
- `loops/whatsapp-card.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: forms. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Heading.
- `body` (string, required): One line of support.
- `number` (string, required): International number; digits kept.
- `display` (string, required): The number as shown.
- `message` (string, required): The message put in the chat box.
- `cta` (string, required): Text of the button.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by its heading |
| Number | `p` | shown left to right in Arabic too |
| Link | `a` | link to wa.me |

## Keyboard

- Tab reaches the button; Enter opens the chat. Nothing is sent until the
  visitor presses send there.
- Every control is at least 44px by 44px.

## Screen reader

- The number is read as digits, in order.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
