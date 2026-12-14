// Generates en/index.html, ar/index.html and the root redirect.
import { mkdirSync, writeFileSync } from 'node:fs';
import { copy } from '../src/content.mjs';
import { page } from '../src/template.mjs';

for (const lang of ['en', 'ar']) {
  mkdirSync(new URL(`../${lang}/`, import.meta.url), { recursive: true });
  writeFileSync(new URL(`../${lang}/index.html`, import.meta.url),
    page(copy[lang]));
}
writeFileSync(new URL('../index.html', import.meta.url), `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MubinFlow Marketing</title>
<meta http-equiv="refresh" content="0;url=/en/">
<script>
  if (/^ar/i.test(navigator.language)) location.replace('/ar/');
</script></head>
<body style="background:#10151c;color:#f4f6f8;font-family:sans-serif">
<p><a href="/en/" style="color:#4fbfa3">English</a> ·
<a href="/ar/" style="color:#4fbfa3">العربية</a></p></body></html>
`);
console.log('pages written');
