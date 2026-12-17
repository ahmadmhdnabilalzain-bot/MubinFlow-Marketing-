# MarketingFaq

Frequently asked questions with the first answer open.

Media, in `lab/w-component-library`:
- `covers/faq-1440.webp`
- `covers/faq-390.webp`
- `loops/faq.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: faq. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `items` ({id, question, answer}[], required): The questions.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Section | `section` | region named by its heading |
| Button | `button` | button with expanded state |

## Keyboard

- Tab reaches each question; Enter or Space opens or closes it.
- Up and Down arrows, Home and End move between questions.
- Every control is at least 44px by 44px.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- Each question is a heading holding a button that reports expanded or
  collapsed.
- An open answer is a region named by its question.

## Motion and reduced motion

Colour changes only, over 150ms; with reduced motion they are instant.

## Targets

Every control is at least 44px by 44px, in both languages.
