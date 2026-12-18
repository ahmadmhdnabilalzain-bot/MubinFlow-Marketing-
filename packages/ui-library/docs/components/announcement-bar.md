# MarketingAnnouncementBar

A thin strip above the header that can be dismissed.

Media, in `lab/w-component-library`:
- `covers/announcement-bar-1440.webp`
- `covers/announcement-bar-390.webp`
- `loops/announcement-bar.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: nav. Wrap it in `MarketingProvider`.

## Props

- `text` (string, required): The announcement.
- `label` (string, required): Name of the region.
- `link` (MarketingLink): One link after the text.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `aside` | complementary named by label |
| Dismiss | `button` | button named Dismiss |

## Keyboard

- Tab reaches the link then Dismiss; Enter removes the bar.
- Every control is at least 44px by 44px.

## Screen reader

- Named region; the dismiss button has a text name.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
