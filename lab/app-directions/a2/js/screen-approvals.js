import { ctx, icon, skel, block, pill } from './ui.js';

export const strings = {
  en: {
    a_t: 'Approve your content', a_s: 'Read each piece. Approve it, comment, ' +
      'or use your free revision.',
    a_clk: 'Approval clock', a_clk_s: 'left to approve before we go on',
    a_rev: 'Free revision', a_rev_1: 'One left', a_rev_0: 'Used',
    a_ok: 'Approve', a_cm: 'Comment', a_rv: 'Use free revision',
    a_ph: 'What should change? Write it in your own words.',
    a_send: 'Send', a_bad: 'Write a few words so the team knows what to ' +
      'change.',
    ap_ok: 'Approved', ap_w: 'Waiting for you', ap_rv: 'Revision requested',
    a_q: 'Will send when you are online',
    i1: 'Home headline', i2: 'Collection introduction', i3: 'Social post, ' +
      'caption',
    e1: 'Fragrance, composed like a poem.',
    e2: 'Small-batch oud and floral blends, made to be worn and remembered.',
    e3: 'Oud at golden hour.',
    a_done_t: 'All content is approved', a_done_p: 'Your team can finish the ' +
      'build.',
    a_done_go: 'See progress',
    a_em_t: 'Nothing to approve yet', a_em_p: 'When content is ready it ' +
      'appears here and we tell you.',
    a_cmt: 'Comment sent to your team',
  },
  ar: {
    a_t: 'اعتمد محتواك', a_s: 'اقرأ كل قطعة. اعتمدها، أو علّق، أو استخدم ' +
      'تعديلك المجاني.',
    a_clk: 'ساعة الاعتماد', a_clk_s: 'متبقية للاعتماد قبل أن نكمل',
    a_rev: 'التعديل المجاني', a_rev_1: 'تعديل واحد متبقٍ', a_rev_0: 'استُخدم',
    a_ok: 'اعتمد', a_cm: 'علّق', a_rv: 'استخدم التعديل المجاني',
    a_ph: 'ما الذي ينبغي تغييره؟ اكتبه بكلماتك.',
    a_send: 'أرسل', a_bad: 'اكتب بضع كلمات ليعرف الفريق ما يجب تغييره.',
    ap_ok: 'معتمد', ap_w: 'بانتظارك', ap_rv: 'طُلب تعديل',
    a_q: 'يُرسل عند عودة الاتصال',
    i1: 'عنوان الصفحة الرئيسية', i2: 'مقدمة المجموعة', i3: 'منشور، النص',
    e1: 'عطرٌ يُنسج كما تُنسج القصيدة.',
    e2: 'تشكيلات صغيرة من العود والأزهار، صُنعت لتُلبَس وتُتذكَّر.',
    e3: 'عودٌ في ساعة الغروب.',
    a_done_t: 'اعتُمد كل المحتوى', a_done_p: 'يستطيع فريقك إنهاء البناء.',
    a_done_go: 'تابع التقدّم',
    a_em_t: 'لا شيء للاعتماد بعد', a_em_p: 'عندما يجهز المحتوى يظهر هنا ' +
      'ونخبرك.',
    a_cmt: 'أُرسل التعليق إلى فريقك',
  },
};

const HRS = 47 * 3600 + 59 * 60 + 12;
const clock = (s) => ctx.n([Math.floor(s / 3600), Math.floor(s / 60) % 60,
  s % 60].map((v) => String(v).padStart(2, '0')).join(':'));

export default {
  ring: { stage: 4.4 / 7, concepts: 1, rounds: 0, clock: HRS / 172800 },
  render() {
    const t = ctx.t, s = ctx.state;
    const head = `<div class="chead"><div><h1 class="title">${t('a_t')}</h1>
      <div class="mid sm">${t('a_s')}</div></div><div class="miniring"
      data-ring></div></div>`;
    if (s === 'loading') return head + `<div aria-busy="true" class="alist">
      ${skel([[120], [120], [120]])}</div>`;
    if (s === 'empty') return head + block('empty', 'pen', t('a_em_t'),
      t('a_em_p'));
    if (s === 'error') return head + block('error', 'alert', t('err_t'),
      t('err_p'), pill(t('retry'), 'approvals', 'quiet', 'refresh'));
    const off = s === 'offline' ? `<div class="banner">${t('off_t')}
      <span class="mid"> ${t('off_p')}</span></div>` : '';
    const done = s === 'done';
    return head + off + `<div class="aclock" data-in><div><div class="cap mid">
      ${t('a_clk')}</div><div class="display num" id="clk">${clock(HRS)}
      </div></div><div class="mid sm">${t('a_clk_s')}</div></div>
      <div class="alist"
        id="alist">${[1, 2, 3].map((n) => item(n, done)).join('')}
      </div>${done ? block('empty', 'check', t('a_done_t'), t('a_done_p'),
      pill(t('a_done_go'), 'delivery')) : ''}`;
  },
  bind(root) {
    let left = HRS;
    const clk = root.querySelector('#clk');
    if (clk) setInterval(() => { left = Math.max(0, left - 1);
      clk.textContent = clock(left);
      ctx.ring({ clock: left / 172800 }); }, 1000);
    root.querySelectorAll('.aitem').forEach((el) => {
      const ok = el.querySelector('[data-ok]');
      const cm = el.querySelector('[data-cm]');
      const box = el.querySelector('.cbox'), st = el.querySelector('.ast');
      if (!ok) return;
      ok.onclick = () => { st.innerHTML = `<i
        class="dot"></i>${ctx.t('ap_ok')}`;
        el.querySelector('.aacts').remove(); box.hidden = true; };
      cm.onclick = () => { box.hidden = false; box.querySelector('textarea')
        .focus(); };
      box.querySelector('button').onclick = () => {
        const v = box.querySelector('textarea').value.trim();
        const er = box.querySelector('.err');
        if (!v) { er.hidden = false; return; }
        st.innerHTML = `<i class="dot"></i>${ctx.t('ap_rv')}`;
        el.querySelector('.aacts').remove(); box.hidden = true;
      };
    });
  },
};

function item(n, done) {
  const t = ctx.t, w = !done && n > 1;
  return `<article class="aitem" data-in><img alt="" src="assets/art/c${[3, 1,
    2][n - 1]}.jpg"><div class="abody"><div class="cap mid">${t('i' + n)}</div>
    <p class="lead hi">${t('e' + n)}</p><div class="ast sm mid"><i class="dot${w
    ? '' : ''}"></i>${t(w ? 'ap_w' : 'ap_ok')}</div>
    ${w ? `<div class="aacts"><button class="pillbtn main press" data-ok>
    <span>${t('a_ok')}</span></button><button class="pillbtn quiet press"
    data-cm><span>${t('a_cm')}</span></button></div><div class="cbox" hidden>
    <textarea class="inp" rows="3" placeholder="${t('a_ph')}"></textarea>
    <p class="err sm" hidden>${t('a_bad')}</p><button class="pillbtn main
    press"><span>${t('a_send')}</span></button></div>` : ''}</div></article>`;
}
