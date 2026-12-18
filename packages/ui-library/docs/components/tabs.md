# MarketingTabs

Tabs with one panel shown at a time.

Media, in `lab/w-component-library`:
- `covers/tabs-1440.webp`
- `covers/tabs-390.webp`
- `loops/tabs.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: nav. Wrap it in `MarketingProvider`.

## Props

- `label` (string, required): Name of the tab list.
- `tabs` ({id,label,content}[], required): The tabs and their panels.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Tab list | `div` | tablist |
| Tab | `button` | tab with selected state |
| Panel | `div` | tabpanel named by its tab |

## Keyboard

- Tab enters the list on the selected tab only.
- Left and Right arrows move between tabs (swapped in Arabic); Home and End jump
  to the ends.
- Every control is at least 44px by 44px.

## Screen reader

- Each tab reports its position and selected state.
- Each panel is named by its tab.

## Motion and reduced motion

Colour changes only, over 150ms; with reduced motion they are instant.

## Targets

Every control is at least 44px by 44px, in both languages.
