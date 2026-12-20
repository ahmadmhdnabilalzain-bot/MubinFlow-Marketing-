import { ctx, pill, icon, block, skel } from './ui.js';

export const strings = {
  en: {
    p_t: 'Pay for your website', p_s: 'One secure payment starts your order.',
    p_sum: 'Website, English and Arabic',
    p_i1: 'Five full-page concepts to choose from',
    p_i2: 'Your chosen concept, built and tested',
    p_i3: 'English and formal Arabic pages',
    p_i4: 'One free revision on every piece of content',
    p_i5: 'Delivery files and a set-up guide',
    p_price: 'Your price from the price list',
    p_price_n: 'Shown at checkout, exactly as on the price list.',
    p_pay: 'Pay with Stripe',
    p_sec: 'Payments are handled by Stripe. We never ' +
      'see or store your card.',
    p_back: 'You return here as soon as Stripe confirms.',
    pr_t: 'Opening secure payment', pr_p: 'Keep this page open. Do not pay ' +
      'twice.',
    ok_t: 'Payment confirmed', ok_p: 'Stripe has confirmed your payment. A ' +
      'receipt is on its way to your email.',
    ok_go: 'Choose your concept',
    ac_t: 'Your bank needs one more check', ac_p: 'Complete the check with ' +
      'your bank. Nothing is charged until you do.',
    ac_go: 'Continue with your bank',
    de_t: 'Your bank declined the payment', de_p: 'No money was taken. Try ' +
      'another card, or contact your bank.',
    de_go: 'Try another card',
    ca_t: 'Payment cancelled', ca_p: 'Nothing was charged. Your order waits ' +
      'for you.',
    ca_go: 'Pay with Stripe',
    p_off: 'You are offline, so payment cannot open. Reconnect and try again.',
  },
  ar: {
    p_t: 'ادفع مقابل موقعك', p_s: 'دفعة واحدة آمنة تبدأ بها طلبك.',
    p_sum: 'موقع إلكتروني بالعربية والإنجليزية',
    p_i1: 'خمسة مفاهيم بصفحات كاملة لتختار منها',
    p_i2: 'مفهومك المختار، مبنياً ومُختبَراً',
    p_i3: 'صفحات بالإنجليزية والعربية الفصحى',
    p_i4: 'تعديل مجاني واحد على كل قطعة محتوى',
    p_i5: 'ملفات التسليم ودليل الإعداد',
    p_price: 'سعرك من قائمة الأسعار',
    p_price_n: 'يظهر عند الدفع تماماً كما في قائمة الأسعار.',
    p_pay: 'ادفع بأمان', p_sec: 'تتم المدفوعات عبر بوابة دفع آمنة. لا نرى ' +
      'بطاقتك ولا نحفظها.',
    p_back: 'تعود إلى هنا فور تأكيد الدفع.',
    pr_t: 'جارٍ فتح الدفع الآمن', pr_p: 'أبقِ هذه الصفحة مفتوحة. لا تدفع ' +
      'مرتين.',
    ok_t: 'تم تأكيد الدفع', ok_p: 'تم تأكيد دفعتك. الإيصال في طريقه إلى بريدك.',
    ok_go: 'اختر مفهومك',
    ac_t: 'يحتاج مصرفك إلى تحقق إضافي',
    ac_p: 'أكمل التحقق مع مصرفك. لا يُخصم ' +
      'شيء قبل ذلك.',
    ac_go: 'تابع مع مصرفك',
    de_t: 'رفض مصرفك عملية الدفع',
    de_p: 'لم يُؤخذ أي مبلغ. جرّب بطاقة أخرى أو ' +
      'تواصل مع مصرفك.',
    de_go: 'جرّب بطاقة أخرى',
    ca_t: 'أُلغيت عملية الدفع', ca_p: 'لم يُخصم شيء. طلبك بانتظارك.',
    ca_go: 'ادفع بأمان',
    p_off: 'أنت غير متصل، فلا يمكن فتح الدفع. اتصل بالإنترنت وأعد المحاولة.',
  },
};

const RES = { ok: ['check', 'concepts'], ac: ['shield', 'payment'],
  de: ['alert', 'payment'], ca: ['close', 'payment'] };

export default {
  ring: { stage: 1.5 / 7, concepts: 0, rounds: 0, clock: 0 },
  render() {
    const t = ctx.t, s = ctx.state;
    const head = `<div class="chead"><div><h1 class="title">${t('p_t')}</h1>
      <div class="mid sm">${t('p_s')}</div></div><div class="miniring"
      data-ring></div></div>`;
    if (s === 'loading') return head + `<div aria-busy="true" class="pgrid">
      ${skel([[240]])}${skel([[160]])}</div>`;
    const sum = `<div class="psum" data-in><div class="lead hi">${t('p_sum')}
      </div><ul class="inc">${[1, 2, 3, 4, 5].map((n) => `<li>${icon('check')}
      <span>${t('p_i' + n)}</span></li>`).join('')}</ul>
      <div class="price"><div><div class="hi">${t('p_price')}</div>
      <div class="lo sm">${t('p_price_n')}</div></div>
      <i class="sk" style="--h:36px;--w:96px" role="img"
      aria-label="${t('p_price')}"></i></div></div>`;
    return head + `<div class="pgrid">${sum}<div class="ppay" data-in>`
      + right(t, s) + '</div></div>';
  },
  bind(root) {
    const b = root.querySelector('#pay');
    if (b) b.onclick = () => { ctx.q.set('state', 'processing');
      location.search = ctx.q.toString(); };
  },
};

function right(t, s) {
  if (s === 'processing') return `<div class="status"><i class="dot"></i><div>
    <div class="hi">${t('pr_t')}</div><div class="mid sm">${t('pr_p')}</div>
    </div></div>${skel([[8, '100%'], [8, '60%']])}`;
  if (RES[s]) return block(s === 'de' ? 'error' : 'empty', RES[s][0],
    t(s + '_t'), t(s + '_p'), pill(t(s + '_go'), RES[s][1], 'main'));
  const off = s === 'offline';
  return `<div class="status"><i class="dot off"></i><div><div class="hi">
    ${t('p_sec')}</div><div class="mid sm">${t('p_back')}</div></div></div>
    ${off ? `<div class="banner">${t('p_off')}</div>` : ''}
    <button class="pillbtn main press" id="pay" ${off ? 'disabled' : ''}>
    ${icon('lock')}<span>${t('p_pay')}</span></button>`;
}
