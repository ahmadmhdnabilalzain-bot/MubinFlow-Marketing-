# Audit report

## axe-core (tags wcag2a to wcag22aa and
best-practice), run on the built page after scrolling everything in

| Scenario | Violations | Rules passed | Incomplete |
|---|---|---|---|
| full/desktop | 0 | 50 | color-contrast |
| full/phone | 0 | 49 | color-contrast |
| dark/desktop | 0 | 50 | color-contrast |
| dark/phone | 0 | 49 | color-contrast |
| more/desktop | 0 | 50 | color-contrast |
| more/phone | 0 | 49 | color-contrast |
| forced/desktop | 0 | 50 | color-contrast |
| forced/phone | 0 | 49 | color-contrast |
| reduced/desktop | 0 | 50 | color-contrast |
| reduced/phone | 0 | 49 | color-contrast |
| lite/desktop | 0 | 50 | color-contrast |
| lite/phone | 0 | 49 | color-contrast |
| rdata/desktop | 0 | 50 | color-contrast |
| rdata/phone | 0 | 49 | color-contrast |

## Weight and carbon per view (brotli text, images as served)

| Scenario | HTML | CSS | JS | Images | Total KB | 3D live | mg CO2e |
|---|---|---|---|---|---|---|---|
| full/desktop | 2.7 | 2.1 | 110.7 | 25.4 | 140.9 | yes | 21.27 |
| full/phone | 2.7 | 2.1 | 110.7 | 45.9 | 161.4 | yes | 24.38 |
| dark/desktop | 2.7 | 2.1 | 110.7 | 25.4 | 140.9 | yes | 21.27 |
| dark/phone | 2.7 | 2.1 | 110.7 | 45.9 | 161.4 | yes | 24.38 |
| more/desktop | 2.7 | 2.1 | 110.7 | 25.4 | 140.9 | yes | 21.27 |
| more/phone | 2.7 | 2.1 | 110.7 | 45.9 | 161.4 | yes | 24.38 |
| forced/desktop | 2.7 | 2.1 | 110.7 | 25.4 | 140.9 | yes | 21.27 |
| forced/phone | 2.7 | 2.1 | 110.7 | 45.9 | 161.4 | yes | 24.38 |
| reduced/desktop | 2.7 | 2.1 | 2.8 | 25.4 | 32.9 | no | 4.97 |
| reduced/phone | 2.7 | 2.1 | 2.8 | 45.9 | 53.5 | no | 8.07 |
| lite/desktop | 2.7 | 2.1 | 2.8 | 25.4 | 32.9 | no | 4.97 |
| lite/phone | 2.7 | 2.1 | 2.8 | 24.7 | 32.2 | no | 4.87 |
| rdata/desktop | 2.7 | 2.1 | 2.8 | 28.4 | 35.9 | no | 5.42 |
| rdata/phone | 2.7 | 2.1 | 2.8 | 27.7 | 35.2 | no | 5.32 |

## Keyboard walk (full, desktop)

| Stop | Ring | Size |
|---|---|---|
| a Skip to content | yes | 159x53 |
| a Lantern Demo Studio | yes | 174x43 |
| a Work | yes | 66x47 |
| a Approach | yes | 102x47 |
| a Questions | yes | 105x47 |
| a Contact | yes | 87x47 |
| select theme | yes | 145x45 |
| button motion | yes | 152x44 |
| a Start a project | yes | 157x54 |
| a See the work | yes | 114x51 |
| summary Does the 3D scene load f | yes | 1200x48 |
| summary Can I pause the motion m | yes | 1200x48 |
| summary Is this a real studio? | yes | 1200x48 |
| input name | yes | 560x51 |
| input email | yes | 560x51 |
| textarea msg | yes | 560x133 |
| button Send enquiry | yes | 149x48 |
| a hello@example.com | yes | 162x20 |

## DOM facts

```
{
 "lang": "en-GB",
 "h1": 1,
 "headings": 8,
 "header": 1,
 "nav": 1,
 "main": 1,
 "footer": 1,
 "sections": 5,
 "ariaAttrs": 17,
 "imgs": 4,
 "noAlt": 0,
 "picture": 4,
 "canvas": 1
}
```
