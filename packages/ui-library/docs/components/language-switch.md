# MarketingLanguageSwitch

Links between the English and Arabic versions of a page.

Media, in `lab/w-component-library`:
- `covers/language-switch-1440.webp`
- `covers/language-switch-390.webp`
- `loops/language-switch.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: nav. Wrap it in `MarketingProvider`.

## Props

- `options` (MarketingLangOption[], required): lang, label, href, current.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Landmark | `nav` | navigation named Language |
| Link | `a` | link with its own lang and hreflang |
| Current | `a` | aria-current=true |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- Every control is at least 44px by 44px.

## Screen reader

- Each link is read in its own language, so the Arabic name is spoken in Arabic.
- A 3px focus ring in the ink colour (accent in dark mode).

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
