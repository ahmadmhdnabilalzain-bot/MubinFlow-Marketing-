import { ctx, pill, icon, skel, block } from './ui.js';
import { run, reduced } from './motion.js';

export const strings = {
  en: {
    c_t: 'Choose your concept', c_s: 'Five directions for your website.',
    c1: 'Dunes', c2: 'Oud', c3: 'Majlis', c4: 'Mirage', c5: 'Atelier',
    n1: 'Warm and open. Welcoming from the first scroll.',
    n2: 'Dark and slow. A fragrance house at night.',
    n3: 'Deep teal and gold. Heritage, quietly confident.',
    n4: 'Soft light and glass. Modern, fresh and gentle.',
    n5: 'Editorial and bold. Large type, sharp lines.',
    c_rec: 'Recommended by your creative director',
    c_go: 'Choose concept {n}', c_of: 'Concept {n} of 5',
    c_sh_t: 'Choose concept {n}, {name}?',
    c_sh_p: 'Your build team starts at once. You can change your mind for ' +
      'five ' +
      'minutes.',
    c_no: 'Not yet', c_yes: 'Choose concept {n}',
    c_ok: 'Concept {n} is chosen', c_win: 'Change window',
    c_left: 'left to change your choice', c_chg: 'Change concept',
    c_lock: 'Your choice is locked. The build has started.',
    c_next: 'See progress', c_off: 'Reconnect to choose your concept.',
  },
  ar: {
    c_t: 'اختر مفهومك', c_s: 'خمسة اتجاهات لموقعك.',
    c1: 'الكثبان', c2: 'العود', c3: 'المجلس', c4: 'السراب', c5: 'الأتيليه',
    n1: 'دافئ ومنفتح. يرحّب بالزائر منذ أول تمرير.',
    n2: 'داكن وهادئ. دار عطور في الليل.',
    n3: 'أخضر عميق وذهب. تراث بثقة هادئة.',
    n4: 'ضوء ناعم وزجاج. عصري ومنعش ولطيف.',
    n5: 'تحريري وجريء. خطوط كبيرة وحدود حادة.',
    c_rec: 'يوصي به مدير الإبداع',
    c_go: 'اختر المفهوم {n}', c_of: 'المفهوم {n} من ٥',
    c_sh_t: 'هل تختار المفهوم {n}، {name}؟',
    c_sh_p: 'يبدأ فريق البناء فوراً. يحق لك تغيير رأيك خلال خمس دقائق.',
    c_no: 'ليس بعد', c_yes: 'اختر المفهوم {n}',
    c_ok: 'تم اختيار المفهوم {n}', c_win: 'مهلة التغيير',
    c_left: 'متبقية لتغيير اختيارك', c_chg: 'غيّر المفهوم',
    c_lock: 'تم تثبيت اختيارك. بدأ البناء.',
    c_next: 'تابع التقدّم', c_off: 'اتصل بالإنترنت لاختيار مفهومك.',
  },
};

const fill = (k, n) => ctx.t(k).replace(/\{n\}/g, ctx.n(n))
  .replace('{name}', ctx.t('c' + n));
const mmss = (s) => ctx.n(`${Math.floor(s / 60)}:${String(Math.floor(s % 60))
  .padStart(2, '0')}`);

export default {
  wide: true,
  ring: { stage: 2.5 / 7, concepts: 1, rounds: 0, clock: 0 },
  render() {
    const t = ctx.t, s = ctx.state;
    const head = `<div class="chead"><div><h1 class="title">${t('c_t')}</h1>
      <div class="mid sm">${t('c_s')}</div></div>
      <div class="miniring" data-ring></div></div>`;
    if (s === 'loading') return head + `<div class="cgrid" aria-busy="true">
      ${skel([[300]])}${skel([[56], [56], [56]])}</div>`;
    if (s === 'error') return head + block('error', 'alert', t('err_t'),
      t('err_p'), pill(t('retry'), 'concepts', 'quiet', 'refresh'));
    const off = s === 'offline';
    return head + (off ? `<div class="banner">${t('off_t')}
      <span class="mid"> ${t('c_off')}</span></div>` : '') + `<div
        class="cgrid">
    <div class="cprev" data-in><div class="shotbox"><img id="shot" alt=""
      src="assets/art/c3.jpg"></div>
    <div class="cinfo"><div><div class="title" id="cn"></div>
    <div class="mid sm" id="cd"></div></div><div id="crec"></div></div></div>
    <div class="cside" data-in><ul class="clist" id="clist">${[1, 2, 3, 4, 5]
      .map((n) => `<li><button class="copt press" data-n="${n}"
      aria-pressed="false"><img alt="" src="assets/art/c${n}.jpg"><span>
      <b class="hi">${t('c' + n)}</b><span class="lo sm num">${fill('c_of', n)}
      </span></span></button></li>`).join('')}</ul>
    <div id="cact"></div></div></div>`;
  },
  bind(root) {
    const t = ctx.t, off = ctx.state === 'offline';
    if (!root.querySelector('#clist')) return;
    let cur = +ctx.q.get('c') || 3, chosen = ctx.state === 'chosen' ? 3 : 0;
    let left = 252, timer;
    const shot = root.querySelector('#shot');
    function sel(n) {
      cur = n;
      root.querySelectorAll('.copt').forEach((b) => b.setAttribute(
        'aria-pressed', +b.dataset.n === n));
      shot.style.opacity = 0; shot.src = `assets/art/c${n}.jpg`;
      run((p) => { shot.style.opacity = p; });
      root.querySelector('#cn').textContent = t('c' + n);
      root.querySelector('#cd').textContent = t('n' + n);
      root.querySelector('#crec').innerHTML = n === 3 ? `<div class="rec">
        <i class="dot"></i><span>${t('c_rec')}</span></div>` : '';
      acts();
    }
    function acts() {
      const a = root.querySelector('#cact');
      if (chosen) {
        a.innerHTML = `<div class="status"><i class="dot"></i><div><div
          class="hi">${fill('c_ok', chosen)}</div><div class="mid sm">
          ${left > 0 ? `<span class="num hi" id="cl">${mmss(left)}</span> ` +
          t('c_left') : t('c_lock')}</div></div></div><div class="acts2">
          ${left > 0 ? `<button class="pillbtn quiet press" id="chg">
          <span>${t('c_chg')}</span></button>` : ''}
          ${pill(t('c_next'), 'progress')}</div>`;
        const c = a.querySelector('#chg');
        if (c) c.onclick = () => { chosen = 0; clearInterval(timer); acts(); };
        return;
      }
      a.innerHTML = `<button class="pillbtn main press" id="go" ${off ?
        'disabled' : ''}><span>${fill('c_go', cur)}</span>
        ${icon('arrow', 'flip')}</button>`;
      a.querySelector('#go').onclick = () => ctx.sheet({
        title: fill('c_sh_t', cur), text: t('c_sh_p'), actions: [
          { label: t('c_no') },
          { label: fill('c_yes', cur), main: 1, fn: () => {
            chosen = cur; left = 300; acts(); tick(); } }] });
    }
    function tick() {
      clearInterval(timer);
      if (reduced && ctx.state === 'chosen') return;
      timer = setInterval(() => {
        left = Math.max(0, left - 1);
        const el = root.querySelector('#cl');
        if (el) el.textContent = mmss(left);
        ctx.ring({ clock: left / 300 });
        if (left <= 0) { clearInterval(timer); acts(); }
      }, 1000);
    }
    root.querySelectorAll('.copt').forEach((b) => {
      b.onclick = () => sel(+b.dataset.n);
    });
    sel(cur);
    if (chosen) { ctx.ring({ clock: left / 300 }); tick(); }
  },
};
