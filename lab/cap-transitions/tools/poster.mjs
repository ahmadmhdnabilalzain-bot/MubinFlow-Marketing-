// Renders the real world once per route and saves the canvas alone as
// a JPEG poster (no-WebGL and slow-network fallback).
// Needs the dev server: npx vite --port 4731
import { launch, open, settleCamera, wait } from './lib.mjs';

const b = await launch();
for (const [key, path] of [['home', 'index'], ['work', 'work'],
  ['contact', 'contact']]) {
  const p = await open(b, { width: 1600, height: 1000 });
  await p.goto(`http://127.0.0.1:4731/taxi/${path}.html`);
  await wait(6000);
  await settleCamera(p);
  await p.addStyleTag({ content: 'main,header,.hud{visibility:hidden}' });
  await wait(500);
  await p.screenshot({ path: `public/posters/${key}.jpg`, type: 'jpeg',
    quality: 78 });
  await p.context().close();
}
await b.close();
