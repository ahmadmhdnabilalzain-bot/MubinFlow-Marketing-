# MarketingNavbar

Header with skip link, brand, links, one action and a mobile menu.

Media, in `lab/w-component-library`:
- `covers/navbar-1440.webp`
- `covers/navbar-390.webp`
- `loops/navbar.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: nav. Wrap it in `MarketingProvider`.

## Props

- `brand` (MarketingLink, required): Name and home link.
- `links` (MarketingLink[], required): Main pages.
- `current` (string): Href of the page now open (aria-current).
- `cta` (MarketingAction): One button on the far side.
- `skipTo` (string): Target of the skip link; default #main.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Skip link | `a` | link, first in tab order |
| Menu button | `button` | button with expanded state |
| Links | `nav > ul` | navigation named Pages |
| Current page | `a` | aria-current=page |

## Keyboard

- Tab first reaches the skip link.
- On a phone, Enter or Space opens the menu; Escape closes it and returns focus
  to the button.
- Every control is at least 44px by 44px.

## Screen reader

- The menu button says Menu or Close menu and reports expanded or collapsed.
- The current page is announced as the current page.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
