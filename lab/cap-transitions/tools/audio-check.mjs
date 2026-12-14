// Does the sound bed survive a navigation? Prints one line per variant.
import { launch, open, SIZES, wait } from './lib.mjs';

const START = { vt: '/vt/index.html', taxi: '/taxi/index.html',
  astro: '/', next: '/' };
const BASE = { vt: 4731, taxi: 4731, astro: 4734, next: 4736 };
const b = await launch();
for (const v of Object.keys(START)) {
  const p = await open(b, SIZES.desk);
  await p.goto(`http://127.0.0.1:${BASE[v]}${START[v]}`);
  await wait(1500);
  await p.click('.snd');
  await wait(1500);
  const read = () => p.evaluate(() => {
    const a = document.getElementById('bed');
    return { t: +a.currentTime.toFixed(2), paused: a.paused };
  });
  const before = await read();
  await p.click('a[data-nav=work]');
  await wait(v === 'vt' ? 1500 : 1500);
  const after = await read();
  const live = !after.paused && after.t > before.t;
  console.log(v.padEnd(6), JSON.stringify(before), '->',
    JSON.stringify(after), live ? 'CONTINUOUS' : 'RESTARTED/STOPPED');
  await p.context().close();
}
await b.close();
