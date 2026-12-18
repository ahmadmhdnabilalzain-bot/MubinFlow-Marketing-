# MarketingDropdownMenu

A button that opens a short list of links.

Media, in `lab/w-component-library`:
- `covers/dropdown-menu-1440.webp`
- `covers/dropdown-menu-390.webp`
- `loops/dropdown-menu.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: nav. Wrap it in `MarketingProvider`.

## Props

- `label` (string, required): Text of the button.
- `items` (MarketingMenuItem[], required): label, href, note, icon.
- `defaultOpen` (boolean): Start with the list open.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Button | `button` | button with expanded state |
| List | `ul` | list of links |
| Link | `a` | link with a short note |

## Keyboard

- Enter or Space opens the list; Down and Up move between the links; Home and
  End jump; Escape closes it and returns to the button.
- Every control is at least 44px by 44px.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The button reports expanded or collapsed.
- The list is plain links, so no menu role is promised.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
