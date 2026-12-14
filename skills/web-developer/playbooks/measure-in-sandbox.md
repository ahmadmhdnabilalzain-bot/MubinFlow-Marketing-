# Playbook: measure speed and contrast

**Trigger**: a built page needs its LCP, CLS and TBT numbers, or its
colours need contrast ratios, and there is no field data or desktop.
**Output**: numbers with the tool, the view and the page that produced
them, written into the `qa-report`. Never an estimate.

## Speed with `site_speed` (lab numbers)

1. Publish the build with `site_workspace` (`act` = preview) so the
   page has an address, or use the client's live address.
2. Call `site_speed` for that address with `view` = mobile, then again
   with `view` = desktop, and for the Arabic page too.
3. Read the three numbers from the answer: largest contentful paint
   (ms), cumulative layout shift, total blocking time (ms). Where the
   answer also has field figures, quote them apart from the lab ones.
4. Call it three times per page and view; quote the median.
5. Write "lab, preview address, mobile view" beside the figures. A
   preview run has no UAE visitor network, so it proves the page
   weight and blocking work, not the field experience; field data is
   in [core web vitals](core-web-vitals.md). When the tool cannot
   reach the page or gives no figure, write UNVERIFIED, never a guess.

## Contrast from the hex values

Compute, never judge by eye. WCAG relative luminance, then the ratio:

```js
const lin = (c) => (c /= 255) <= 0.03928
  ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
console.log(ratio('#767676', '#ffffff').toFixed(2)); // 4.54
```

- Report each pair as "text #hex on #hex = 4.54:1" to two decimals,
  with its size and weight. Needed: 4.5:1 for body text, 3:1 for
  large text (24 px, or 19 px bold) and for interface outlines.
- Test every text and background pair in both themes and every state:
  hover, focus, disabled, text over an image (use the worst pixel
  behind the text, sampled from the render, not the average).
- A pair under its line is changed and re-measured; "close" is a fail.
- Transparent colours are first flattened onto what is behind them.
