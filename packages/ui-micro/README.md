# @payroll/marketing-ui-micro

Eleven small interface controls for client sites and tools: switch,
checkbox, range, stepper, tooltip, input, selector, pagination,
breadcrumb, accordion and modal. They sit beside `marketing-ui-library`
(section-level pieces) and share nothing with it.

- **Tuning schema.** Each control exports `<NAME>_SCHEMA`: a list of
  fields (number, boolean or enum) with an English and an Arabic label.
  `resolveTune(schema, partial)` clamps, snaps and falls back, so a
  panel, an export or an agent can drive a control from data.
  `MICRO_SPECS` lists every control with its schema and a UAE sample.
- **English and Arabic.** Logical CSS only; direction comes from the
  page (`dir`). Built-in words (screen-reader names, On / Off) come from
  `microWords(lang)`; numbers use `ar-AE` / `en-AE`.
- **Light and dark.** Hex colour tokens on `:root`, swapped by
  `data-mode="dark"` or the system setting. Include `MICRO_CSS` once.
- **Reduced motion.** Motion is transform, opacity and colour; under
  `prefers-reduced-motion: reduce` every duration drops to nothing.
- **44 px targets.** Every interactive element is at least 44 by 44.

```tsx
import { MICRO_CSS, Switch } from "@payroll/marketing-ui-micro";
<Switch lang="ar" label="تنبيهات الدفع" tune={{ size: "lg", ms: 200 }} />
```

## Checks

- `pnpm --filter @payroll/marketing-ui-micro test` runs the schema,
  markup and Chromium tests (needs Chromium; set `CHROMIUM_PATH`).
- `pnpm --filter @payroll/marketing-ui-micro proof` renders every
  control in eight views and writes pictures and the measured report.
- `pnpm --filter @payroll/marketing-ui-micro gallery` builds the page.
