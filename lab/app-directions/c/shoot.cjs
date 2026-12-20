// node shoot.cjs [page ...]  -> shots/<screen>-<device>-<lang>.png (2x)
const { chromium } = require('playwright');
const path = require('path');
const root = 'file://' + path.resolve(__dirname);
const SCREENS = {
  signin: ['signin.html', ''], 'signin-code': ['signin.html', '&step=code'],
  home: ['home.html', ''], concepts: ['concepts.html', ''],
  'concepts-pick': ['concepts.html', '&state=confirm'],
  'concepts-sealed': ['concepts.html', '&state=sealed'],
  job: ['job.html', ''], 'job-changes': ['job.html', '&scroll=chg'],
  'job-approved': ['job.html', '&state=approved&scroll=appr'],
  messages: ['messages.html', '']
};
const DEV = { phone: [390, 844], desktop: [1440, 900] };
(async () => {
  const only = process.argv.slice(2);
  const b = await chromium.launch();
  for (const [name, [file, extra]] of Object.entries(SCREENS)) {
    if (only.length && !only.includes(name)) continue;
    for (const [dev, [w, h]] of Object.entries(DEV)) {
      for (const lang of ['en', 'ar']) {
        const ctx = await b.newContext({ viewport: { width: w, height: h },
          deviceScaleFactor: 2, hasTouch: dev === 'phone' });
        const p = await ctx.newPage();
        await p.goto(`${root}/${file}?lang=${lang}&still=1${extra}`);
        await p.waitForTimeout(1800);
        await p.screenshot({ path: `shots/${name}-${dev}-${lang}.png` });
        await ctx.close();
      }
    }
  }
  await b.close();
})();
