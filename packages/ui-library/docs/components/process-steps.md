# MarketingProcessSteps

Numbered steps of how the work runs.

Media, in `lab/w-component-library`:
- `covers/process-steps-1440.webp`
- `covers/process-steps-390.webp`
- `loops/process-steps.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: flow. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `steps` (MarketingStep[], required): title, body.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| List | `ol` | ordered list |
| Number | `p` | text read as Step N |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- The number is read as Step 01, and so on.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
