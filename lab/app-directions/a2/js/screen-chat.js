import { ctx, icon, skel, block, pill } from './ui.js';

export const strings = {
  en: {
    ch_t: 'Your website', ch_s: 'Account Manager and Creative Director',
    ch_day: 'Today', ch_ph: 'Write to your team', ch_send: 'Send',
    ch_g1: 'Welcome, Noura. Your five concepts are ready. Take your time. ' +
      'Your ' +
      'creative director recommends concept 3.',
    ch_g2: 'Majlis carries your heritage without feeling dated. The arch ' +
      'frames the bottle the way a boutique window would.',
    ch_g3: 'Thank you. I like it. Could the gold be a little warmer?',
    ch_g4: 'Of course. Warmth is easy to tune. Shall I note it for your Art ' +
      'Director now?',
    ch_q1: 'Yes, please note it', ch_q2: 'Keep the gold as it is',
    ch_ev: 'Your five concepts are ready',
    ch_open: 'Choose your concept',
    ch_sent: 'Sent', ch_queued: 'Waiting to send', ch_failed: 'Not sent',
    ch_retry: 'Try again',
    ch_em_t: 'This service has not started',
    ch_em_p: 'Every service has its own chat. It opens when you start it.',
    ch_other: 'Logo and identity',
    am: 'Account Manager', cd: 'Creative Director', me: 'You',
    ch_rep: 'Received. I have passed this on and will update you here.',
  },
  ar: {
    ch_t: 'موقعك الإلكتروني', ch_s: 'مدير الحساب ومدير الإبداع',
    ch_day: 'اليوم', ch_ph: 'اكتب إلى فريقك', ch_send: 'إرسال',
    ch_g1: 'أهلاً بك يا نورة. مفاهيمك الخمسة جاهزة. خذي وقتك. يوصي مدير ' +
      'الإبداع بالمفهوم الثالث.',
    ch_g2: 'المجلس يحمل تراثك دون أن يبدو قديماً. القوس يؤطّر الزجاجة كما ' +
      'تفعل ' +
      'واجهة البوتيك.',
    ch_g3: 'شكراً لكم. أعجبني. هل يمكن أن يكون الذهبي أدفأ قليلاً؟',
    ch_g4: 'بكل سرور. الدفء سهل الضبط. هل أدوّنه للمدير الفني الآن؟',
    ch_q1: 'نعم، دوّنه من فضلك', ch_q2: 'أبقِ الذهبي كما هو',
    ch_ev: 'مفاهيمك الخمسة جاهزة',
    ch_open: 'اختر مفهومك',
    ch_sent: 'أُرسلت', ch_queued: 'بانتظار الإرسال', ch_failed: 'لم تُرسل',
    ch_retry: 'أعد المحاولة',
    ch_em_t: 'لم تبدأ هذه الخدمة',
    ch_em_p: 'لكل خدمة محادثتها الخاصة. تُفتح عند بدئها.',
    ch_other: 'الشعار والهوية',
    am: 'مدير الحساب', cd: 'مدير الإبداع', me: 'أنت',
    ch_rep: 'وصلت رسالتك. حوّلتها وسأوافيك بالتحديث هنا.',
  },
};

const msg = (who, txt, time, mine, tag = '') => `<div class="msg${mine ?
  ' mine' : ''}" data-in>${mine ? '' : `<div class="cap mid who">${ctx.t(who)}
  </div>`}<p>${txt}</p><div class="lo sm meta2"><time class="num">${ctx.n(time)}
  </time>${tag}</div></div>`;

export default {
  ring: { stage: 2.5 / 7, concepts: 3 / 5, rounds: 0, clock: 0 },
  render() {
    const t = ctx.t, s = ctx.state, head = `<div class="chead"><div>
      <h1 class="title">${t('ch_t')}</h1><div class="mid sm">${t('ch_s')}</div>
      </div><div class="miniring" data-ring></div></div>`;
    if (s === 'loading') return head + `<div class="log" aria-busy="true">
      ${skel([[56, '70%'], [40, '45%'], [72, '75%'], [40, '35%']])}</div>`;
    if (s === 'error') return head + block('error', 'alert', t('err_t'),
      t('err_p'), pill(t('retry'), 'chat', 'quiet', 'refresh'));
    if (s === 'empty') return head + block('empty', 'chat', t('ch_em_t'),
      t('ch_em_p'), pill(t('ch_other'), 'chat', 'quiet'));
    const off = s === 'offline', failed = s === 'failed';
    return head + (off ? `<div class="banner">${t('off_t')}<span class="mid">
      ${' ' + t('off_p')}</span></div>` : '') + `<div class="log" id="log">
    <div class="lo sm center" data-in>${t('ch_day')}</div>
    ${msg('am', t('ch_g1'), '09:41')}${msg('cd', t('ch_g2'), '09:43')}
    ${msg('me', t('ch_g3'), '09:50', 1, ` · ${t('ch_sent')}`)}
    ${msg('am', t('ch_g4'), '09:52')}
    <div class="qr" data-in><button class="chip press">${t('ch_q1')}</button>
    <button class="chip press">${t('ch_q2')}</button></div>
    ${off ? msg('me', t('ch_q1'), '10:12', 1, ` · ${t('ch_queued')}`) : ''}
    ${failed ? msg('me', t('ch_q1'), '10:12', 1, ` · <span class="bad">
    ${t('ch_failed')}</span> <button class="quietlink press" data-retry>
    ${t('ch_retry')}</button>`) : ''}
    <div class="evt" data-in><i class="dot"></i><span>${t('ch_ev')}</span>
    ${pill(t('ch_open'), 'concepts', 'main')}</div></div>
    <form class="comp" id="comp"><input class="inp" id="txt" autocomplete="off"
    placeholder="${t('ch_ph')}" aria-label="${t('ch_ph')}"><button class=
    "send press" aria-label="${t('ch_send')}" type="submit">
    ${icon('send', 'flip', 20)}</button></form>`;
  },
  bind(root) {
    const f = root.querySelector('#comp'), log = root.querySelector('#log');
    if (!f) return;
    log.scrollTop = log.scrollHeight;
    f.onsubmit = (e) => {
      e.preventDefault();
      const v = f.txt.value.trim(); if (!v) return;
      const d = document.createElement('div'); d.textContent = v;
      log.insertAdjacentHTML('beforeend', msg('me', d.innerHTML, '10:12', 1,
        ` · ${ctx.t('ch_sent')}`));
      f.txt.value = '';
      setTimeout(() => {
        log.insertAdjacentHTML('beforeend',
          msg('am', ctx.t('ch_rep'), '10:13'));
        log.scrollTop = log.scrollHeight;
      }, 900);
      log.scrollTop = log.scrollHeight;
    };
  },
};
