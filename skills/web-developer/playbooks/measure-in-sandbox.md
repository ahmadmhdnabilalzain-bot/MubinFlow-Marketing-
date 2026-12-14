# Playbook: measure speed and contrast in a sandbox

**Trigger**: a built page needs its LCP, CLS and TBT numbers, or its
colours need contrast ratios, and there is no field data or desktop.
**Output**: numbers with the command, the build and the viewport that
produced them, written into the `qa-report`. Never an estimate.

## Lighthouse in a sandbox (lab numbers)

1. Serve the built folder: `python3 -m http.server 8123 -d dist &`.
2. Find the browser. The sandbox ships Chromium under
   `/opt/pw-browsers/` (for example
   `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`); a
   Playwright install has its own. Use `ls /opt/pw-browsers`.
3. Run Lighthouse from a scratch folder, not the repository:
   `npm i lighthouse@12.6.1`, then
   `CHROME_PATH=<chrome> npx lighthouse http://localhost:8123/
   --chrome-flags="--headless=new --no-sandbox"
   --only-categories=performance --output=json
   --output-path=out.json --quiet`
4. Read the three numbers from the JSON:
   `audits["largest-contentful-paint"].numericValue` (ms),
   `audits["cumulative-layout-shift"].numericValue`,
   `audits["total-blocking-time"].numericValue` (ms).
5. Run it twice, phone (the default) and desktop (`--preset=desktop`),
   and for the Arabic page too. Quote the median of three runs.
6. Write "lab, localhost, emulated phone, Lighthouse 12.6.1" beside
   the figures. A localhost run has no network delay, so it proves the
   page weight and blocking work, not the UAE field experience; field
   data is in [core web vitals](core-web-vitals.md). No browser or no
   install possible: write UNVERIFIED, never a guess.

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
