# MarketingGalleryGrid

Thumbnails that open larger in a dialog.

Media, in `lab/w-component-library`:
- `covers/gallery-grid-1440.webp`
- `covers/gallery-grid-390.webp`
- `loops/gallery-grid.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: gallery. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `items` (MarketingPicture[], required): id, label, seed, caption.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| List | `ul` | list of buttons |
| Thumbnail | `button` | button, opens a dialog |
| Dialog | `dialog` | modal dialog named by its title |

## Keyboard

- Tab reaches each thumbnail; Enter opens it.
- In the dialog, focus stays inside; Escape closes and focus returns to the
  thumbnail.
- Every control is at least 44px by 44px.

## Screen reader

- Each picture has alt text; the button adds View larger.
- The dialog is named by the picture's label.

## Motion and reduced motion

The dialog fades in over 150ms; with reduced motion it just appears.

## Targets

Every control is at least 44px by 44px, in both languages.
