import { ctx, icon, skel, block, pill, status } from './ui.js';

export const strings = {
  en: {
    g_t: 'Your website is being built', g_s: 'Live. Updated just now.',
    g_k: 'Stage', g_now: 'Right now',
    g_do: 'Your front-end lead is building the Collection page.',
    s1: 'Brief', s2: 'Payment', s3: 'Concept', s4: 'Build', s5: 'Content',
    s6: 'Review', s7: 'Delivery',
    d_done: 'Done', d_now: 'In progress', d_next: 'Next',
    g_next: 'What happens next',
    g_n1: 'You approve the words and images, with one free revision each.',
    g_n2: 'We deliver your files and a set-up guide.',
    g_em_t: 'Your build starts after you choose a concept',
    g_em_p: 'Choose one of your five concepts and the team begins at once.',
    g_em_go: 'Choose your concept',
    g_feed: 'Studio floor',
    f1: 'Front-end Lead', f1t: 'Building the Collection page from your ' +
      'concept.',
    f2: 'Arabic Language Editor', f2t: 'Read every Arabic line for tone and ' +
      'grammar.',
    f3: 'Creative Director', f3t: 'Signed off the colour and type for your ' +
      'build.',
  },
  ar: {
    g_t: 'جارٍ بناء موقعك', g_s: 'مباشر. حُدّث الآن.',
    g_k: 'المرحلة', g_now: 'الآن',
    g_do: 'يبني قائد التطوير صفحة المجموعة.',
    s1: 'الموجز', s2: 'الدفع', s3: 'المفهوم', s4: 'البناء', s5: 'المحتوى',
    s6: 'المراجعة', s7: 'التسليم',
    d_done: 'اكتملت', d_now: 'قيد العمل', d_next: 'التالية',
    g_next: 'ما الخطوات القادمة',
    g_n1: 'تعتمد النصوص والصور، مع تعديل مجاني واحد لكل قطعة.',
    g_n2: 'نسلّمك ملفاتك ودليل الإعداد.',
    g_em_t: 'يبدأ البناء بعد اختيارك مفهوماً',
    g_em_p: 'اختر أحد مفاهيمك الخمسة ويبدأ الفريق فوراً.',
    g_em_go: 'اختر مفهومك',
    g_feed: 'أرضية الاستوديو',
    f1: 'قائد التطوير', f1t: 'يبني صفحة المجموعة من مفهومك.',
    f2: 'محرّر اللغة العربية', f2t: 'قرأ كل سطر عربي للتأكد من النبرة ' +
      'والقواعد.',
    f3: 'مدير الإبداع', f3t: 'اعتمد الألوان والخطوط لبنائك.',
  },
};

export default {
  ring: { stage: 3.55 / 7, concepts: 1, rounds: 0, clock: 0 },
  render() {
    const t = ctx.t, s = ctx.state;
    const head = `<div class="chead"><div><h1 class="title">${t('g_t')}</h1>
      <div class="mid sm">${t('g_s')}</div></div></div>`;
    if (s === 'loading') return head + `<div class="pgrid" aria-busy="true">
      ${skel([[300]])}${skel([[48], [48], [48], [48]])}</div>`;
    if (s === 'empty') return head + block('empty', 'orders', t('g_em_t'),
      t('g_em_p'), pill(t('g_em_go'), 'concepts'));
    if (s === 'error') return head + block('error', 'alert', t('err_t'),
      t('err_p'), pill(t('retry'), 'progress', 'quiet', 'refresh'));
    const rows = [1, 2, 3, 4, 5, 6, 7].map((n) => {
      const k = n < 4 ? 'd_done' : n === 4 ? 'd_now' : 'd_next';
      return `<li class="srow ${n === 4 ? 'now' : ''}"><i class="dot${n > 4 ?
        ' off' : ''}"></i><span class="${n > 4 ? 'mid' : 'hi'}">${t('s' + n)}
        </span><span class="${n === 4 ? 'gold' : 'lo'} sm">${t(k)}</span></li>`;
    }).join('');
    const off = s === 'offline' ? `<div class="banner">${t('off_t')}
      <span class="mid"> ${t('off_p')}</span></div>` : '';
    return head + off + `<div class="pgrid"><div class="phero" data-in>
      <div class="ringarea big" data-ring></div>
      ${status(t('g_do'), t('g_now'))}</div><div class="pside" data-in>
      <ul class="stages">${rows}</ul><div class="hi pnx">${t('g_next')}</div>
      <p class="mid sm">${t('g_n1')}</p><p class="mid sm">${t('g_n2')}</p>
      <div class="hi pnx">${t('g_feed')}</div>${[1, 2, 3].map((n) => `<div
      class="fd"><div class="mid sm">${t('f' + n)}</div><div>${t('f' + n + 't')}
      </div></div>`).join('')}</div></div>`;
  },
};
