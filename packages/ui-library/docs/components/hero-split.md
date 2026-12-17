# MarketingHeroSplit

Text beside a picture; the sides swap in Arabic.

Media, in `lab/w-component-library`:
- `covers/hero-split-1440.webp`
- `covers/hero-split-390.webp`
- `loops/hero-split.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: hero. Wrap it in `MarketingProvider`.

## Props

- `eyebrow` (string): Small line above the title.
- `title` (string, required): The page's main heading (h1).
- `lede` (string): One or two sentences of support.
- `actions` (MarketingAction[]): Up to two buttons: label, href, variant.
- `note` (string): Small print beneath the buttons.
- `media` (ReactNode): Your own picture or video; a drawn picture shows if left
  out.
- `mediaLabel` (string): Alt text; leave out when the picture is decorative.
- `mediaFirst` (boolean): Put the picture first.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | labelled by the heading |
| Title | `h1` | heading level 1 |
| Picture | `svg` | decorative or image with label |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The title is a heading, so heading navigation finds the block.
- A picture with no label is hidden from assistive technology; with a label it
  is announced as an image.

## Motion and reduced motion

The text rises 12px and fades in over 400ms; with reduced motion it simply
appears.

## Targets

Every control is at least 44px by 44px, in both languages.
