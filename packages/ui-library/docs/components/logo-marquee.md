# MarketingLogoMarquee

The wall drifting, with a button to stop it.

Media, in `lab/w-component-library`:
- `covers/logo-marquee-1440.webp`
- `covers/logo-marquee-390.webp`
- `loops/logo-marquee.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: proof. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Name of the region.
- `names` (string[], required): Names or sectors.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by title |
| Track | `ul` | list; the second copy is hidden |
| Pause | `button` | named Pause or Play |

## Keyboard

- Tab reaches the pause button; Enter or Space toggles.
- Every control is at least 44px by 44px.

## Screen reader

- Only one copy of the list is read.
- The button is named for what it does next: Pause or Play.

## Motion and reduced motion

Drifts left (right in Arabic) at 40s a loop; the button stops it; it starts
stopped with reduced motion.

## Targets

Every control is at least 44px by 44px, in both languages.
