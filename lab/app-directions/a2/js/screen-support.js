import { ctx, icon, skel, block, pill } from './ui.js';

export const strings = {
  en: {
    p_t: 'Help', p_s: 'Answers first. If you still need us, write below.',
    q1: 'How long does my website take?', a1: 'Your timeline shows on the ' +
      'progress page and updates as each stage finishes.',
    q2: 'What does the free revision cover?', a2: 'One round of changes to ' +
      'each piece of content, within 48 hours of it being ready.',
    q3: 'Can I change my concept after choosing?', a3: 'Yes, during the five ' +
      'minutes after you pick. After that the build begins.',
    q4: 'Where do I download my files?',
    a4: 'On the delivery page, once your ' +
      'content is approved.',
    p_form: 'Write to the team', p_name: 'Your name', p_mail: 'Email address',
    p_msg: 'How can we help?', p_send: 'Send message',
    p_bad: 'Please complete every field.', p_sent_t: 'Message sent',
    p_sent_p: 'We reply within one working day.', p_err: 'We could not send ' +
      'it. Try again.',
    p_off: 'You are offline. Your message will send when you are back.',
  },
  ar: {
    p_t: 'المساعدة', p_s: 'الإجابات أولاً. وإن احتجت إلينا فاكتب لنا أدناه.',
    q1: 'كم يستغرق إنجاز موقعي؟',
    a1: 'يظهر جدولك في صفحة التقدّم ويتحدّث عند ' +
      'اكتمال كل مرحلة.',
    q2: 'ماذا يشمل التعديل المجاني؟',
    a2: 'جولة واحدة من التعديلات على كل قطعة ' +
      'محتوى، خلال ٤٨ ساعة من جاهزيتها.',
    q3: 'هل أستطيع تغيير المفهوم بعد اختياره؟', a3: 'نعم، خلال الدقائق الخمس ' +
      'التي تلي الاختيار. بعدها يبدأ البناء.',
    q4: 'أين أنزّل ملفاتي؟', a4: 'في صفحة التسليم، بعد اعتماد المحتوى.',
    p_form: 'اكتب للفريق', p_name: 'اسمك', p_mail: 'البريد الإلكتروني',
    p_msg: 'كيف نساعدك؟', p_send: 'أرسل الرسالة',
    p_bad: 'يرجى إكمال كل الحقول.', p_sent_t: 'أُرسلت الرسالة',
    p_sent_p: 'نردّ خلال يوم عمل واحد.', p_err: 'تعذّر الإرسال. حاول مجدداً.',
    p_off: 'أنت غير متصل. ستُرسل رسالتك عند عودة الاتصال.',
  },
};

export default {
  ring: { stage: 0, concepts: 0, rounds: 0, clock: 0 },
  render() {
    const t = ctx.t, s = ctx.state;
    const head = `<div class="chead"><div><h1 class="title">${t('p_t')}</h1>
      <div class="mid sm">${t('p_s')}</div></div></div>`;
    if (s === 'loading') return head + `<div aria-busy="true">${skel([[56],
      [56], [56], [56]])}</div>`;
    if (s === 'sent') return head + block('empty', 'check', t('p_sent_t'),
      t('p_sent_p'), pill(t('back_home'), 'home', 'quiet'));
    const faq = [1, 2, 3, 4].map((n) => `<details class="faq"><summary>
      <span>${t('q' + n)}</span>${icon('chevron', 'chev')}</summary>
      <p class="mid">${t('a' + n)}</p></details>`).join('');
    const note = s === 'offline' ? `<div class="banner">${t('p_off')}</div>`
      : s === 'error' ? `<div class="banner err">${t('p_err')}</div>` : '';
    return head + `<div class="sgrid"><section data-in>${faq}</section>
      <form data-in class="sform" novalidate><h2 class="cap mid">${t('p_form')}
      </h2>${note}<input class="inp" name="n" placeholder="${t('p_name')}"
      autocomplete="name"><input class="inp" name="e" type="email"
      placeholder="${t('p_mail')}" autocomplete="email"><textarea class="inp"
      name="m" rows="4" placeholder="${t('p_msg')}"></textarea>
      <p class="err sm" hidden>${t('p_bad')}</p>
      <button class="pillbtn main press" type="submit"><span>${t('p_send')}
      </span>${icon('arrow', 'flip')}</button></form></div>`;
  },
  bind(root) {
    const f = root.querySelector('.sform');
    if (!f) return;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = [...f.querySelectorAll('.inp')].every((i) => i.value.trim());
      f.querySelector('.err').hidden = ok;
      if (ok) ctx.go('support?state=sent');
    });
  },
};
