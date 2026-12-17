# MarketingCookieNotice

A notice with two equal choices. It does not trap focus.

Media, in `lab/w-component-library`:
- `covers/cookie-notice-1440.webp`
- `covers/cookie-notice-390.webp`
- `loops/cookie-notice.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: footer. Wrap it in `MarketingProvider`.

## Props

- `label` (string, required): Name of the region.
- `text` (string, required): The notice.
- `policy` (MarketingLink, required): Link to the full text.
- `onChoice` ((accepted: boolean) => void): Called with the choice.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by label |
| Decline | `button` | button |
| Accept | `button` | button, same weight as Decline |

## Keyboard

- Tab reaches the link, Decline and Accept; Enter chooses and the notice goes.
- Every control is at least 44px by 44px.

## Screen reader

- A named region, not a dialog: the page stays usable.
- Both choices look and read the same.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
