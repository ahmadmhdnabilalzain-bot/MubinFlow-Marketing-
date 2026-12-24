// The one small clean page the proof pages are built on.
const BASE = 'body{margin:0;background:#f4f1ea;color:#14211c;'
  + 'font-family:Inter,sans-serif;font-size:17px;line-height:1.5}'
  + 'h1{font-size:64px;line-height:1.05;margin:40px}p{margin:24px 40px;'
  + 'max-width:600px}';

export const page = (body, css = '', attrs = 'lang="en" dir="ltr"') =>
  `<!doctype html><html ${attrs}><head><meta charset="utf-8">`
  + '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + `<style>${BASE}${css}</style></head><body>${body}</body></html>`;

