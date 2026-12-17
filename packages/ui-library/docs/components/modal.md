# MarketingModal

A button that opens a modal dialog.

Media, in `lab/w-component-library`:
- `covers/modal-1440.webp`
- `covers/modal-390.webp`
- `loops/modal.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: overlay. Wrap it in `MarketingProvider`.

## Props

- `triggerLabel` (string, required): Text of the button.
- `title` (string, required): Dialog title.
- `children` (ReactNode, required): Dialog body.
- `triggerVariant` (primary or secondary): Look of the button.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Button | `button` | button with a popup |
| Dialog | `dialog` | modal dialog named by its title |
| Close | `button` | button named Close |

## Keyboard

- Enter opens it; focus moves inside and is held there.
- Escape or Close shuts it; focus returns to the button.
- Every control is at least 44px by 44px.

## Screen reader

- Built on the browser's own dialog: the page behind is inert.
- Named by its title.

## Motion and reduced motion

Fades in over 150ms; instant with reduced motion.

## Targets

Every control is at least 44px by 44px, in both languages.
