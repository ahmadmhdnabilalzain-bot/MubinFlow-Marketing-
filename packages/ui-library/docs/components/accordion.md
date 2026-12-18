# MarketingAccordion

Headings with buttons that show and hide answers.

Media, in `lab/w-component-library`:
- `covers/accordion-1440.webp`
- `covers/accordion-390.webp`
- `loops/accordion.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: faq. Wrap it in `MarketingProvider`.

## Props

- `items` (MarketingAccordionItem[], required): id, question, answer.
- `headingLevel` (2, 3 or 4): Level of the question headings.
- `single` (boolean): Only one answer open at a time.
- `openFirst` (boolean): Start with the first answer open.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Heading | `h3` | heading holding the button |
| Button | `button` | button with expanded state |
| Answer | `div` | region named by its question |

## Keyboard

- Tab reaches each question; Enter or Space opens or closes it.
- Up and Down arrows, Home and End move between questions.
- Every control is at least 44px by 44px.

## Screen reader

- Each question is a heading holding a button that reports expanded or
  collapsed.
- An open answer is a region named by its question.

## Motion and reduced motion

Colour changes only, over 150ms; with reduced motion they are instant.

## Targets

Every control is at least 44px by 44px, in both languages.
