# MarketingQuoteForm

Pick a service and budget, add details, leave an email.

Media, in `lab/w-component-library`:
- `covers/quote-form-1440.webp`
- `covers/quote-form-390.webp`
- `loops/quote-form.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: forms. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `submitLabel` (string, required): Text of the button.
- `action` (string): Where the form posts without a handler.
- `onSubmit` ((data) => answer): Send the values; true or ok means arrived.
- `labels` (MarketingQuoteLabels, required): service, budget, details, email.
- `services` (string[], required): Radio choices.
- `budgets` (string[], required): Options of the select.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Services | `fieldset` | radio group named by its legend |
| Choice | `input type=radio` | radio |
| Budget | `select` | combo box |
| Email | `input type=email` | ltr text box |

## Keyboard

- Tab moves between fields; Enter submits. Every control is at least 44px by
  44px. Arrow keys move inside the radio group.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- Every field has a visible label tied to it; required fields say so in words.
- The thank-you or try-again line is a status region, announced.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
