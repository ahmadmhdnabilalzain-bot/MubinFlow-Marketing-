// Writes en/index.html, ar/index.html and the root redirect.
import { mkdirSync, writeFileSync } from 'node:fs';
import { en, ar } from './content.mjs';
import { posterSvg } from './poster.mjs';
import { page } from './template.mjs';

for (const c of [en, ar]) {
  mkdirSync(c.lang, { recursive: true });
  writeFileSync(`${c.lang}/index.html`, page(c, posterSvg(c.poster)));
}
writeFileSync('index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MubinFlow</title>
<script>
var l=(navigator.language||'en').slice(0,2)==='ar'?'ar':'en';
location.replace('/'+l+'/');
</script>
<meta http-equiv="refresh" content="1;url=/en/">
</head><body><a href="/en/">English</a> <a href="/ar/">العربية</a>
</body></html>
`);
console.log('pages written');
