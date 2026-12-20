// node shoot.cjs [screen ...] -> shots/<screen>-<device>-<lang>.png (2x)
const { chromium } = require('playwright');
const path = require('path');
const root = 'file://' + path.resolve(__dirname);
const S = {
  signin: ['signin.html', ''], 'signin-code': ['signin.html', '&step=code'],
  'signin-error': ['signin.html', '&step=bad'],
  home: ['home.html', ''], chat: ['messages.html', ''],
  concepts: ['concepts.html', ''], 'concepts-pick': ['concepts.html', '&state=confirm'],
  'concepts-sealed': ['concepts.html', '&state=sealed'],
  pay: ['pay.html', ''], 'pay-waiting': ['pay.html', '&pay=waiting'],
  'pay-confirmed': ['pay.html', '&pay=confirmed'], 'pay-failed': ['pay.html', '&pay=failed'],
  job: ['job.html', ''], 'job-changes': ['job.html', '&scroll=chg'],
  'job-approved': ['job.html', '&state=approved&scroll=appr'],
  approve: ['approve.html', ''], 'approve-done': ['approve.html', '&state=approved'],
  delivery: ['delivery.html', ''], 'delivery-done': ['delivery.html', '&state=downloaded'],
  support: ['support.html', ''], 'support-sent': ['support.html', '&state=sent'],
  'home-dark': ['home.html', '&theme=dark'], 'chat-dark': ['messages.html', '&theme=dark']
};
for (const p of ['home', 'chat', 'concepts', 'pay', 'job', 'approve', 'delivery', 'support']) {
  const f = { home: 'home', chat: 'messages', concepts: 'concepts', pay: 'pay', job: 'job',
    approve: 'approve', delivery: 'delivery', support: 'support' }[p];
  for (const st of ['loading', 'empty', 'error', 'offline']) S[`${p}-${st}`] = [`${f}.html`, `&state=${st}`];
}
const DEV = { phone: [390, 844], desktop: [1440, 900] };
(async () => {
  const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const light = process.argv.includes('--phone');
  const b = await chromium.launch();
  for (const [name, [file, extra]] of Object.entries(S)) {
    if (only.length && !only.some(o => name === o || (o.endsWith('*') && name.startsWith(o.slice(0, -1))))) continue;
    for (const [dev, [w, h]] of Object.entries(DEV)) {
      if (light && dev !== 'phone') continue;
      for (const lang of ['en', 'ar']) {
        const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2,
          hasTouch: dev === 'phone', reducedMotion: 'reduce' });
        const p = await ctx.newPage();
        const errs = []; p.on('pageerror', e => errs.push(e.message));
        await p.goto(`${root}/${file}?lang=${lang}&still=1${extra}`);
        await p.waitForTimeout(700);
        await p.screenshot({ path: `shots/${name}-${dev}-${lang}.png` });
        if (errs.length) console.log(name, dev, lang, errs);
        await ctx.close();
      }
    }
  }
  await b.close();
})();
