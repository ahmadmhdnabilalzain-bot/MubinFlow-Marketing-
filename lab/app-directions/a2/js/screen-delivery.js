import { ctx, icon, skel, block, pill } from './ui.js';

export const strings = {
  en: {
    d_t: 'Your website is ready', d_s: 'Download your files, then pick where ' +
      'it will live.',
    d_files: 'Your files', d_dl: 'Download', d_dl_all: 'Download everything',
    d_f1: 'Website files', d_f2: 'Images and brand kit', d_f3: 'Content ' +
      'document',
    d_ready: 'Ready', d_prep: 'Preparing',
    d_host: 'Where will it live?', d_host_s: 'Choose a host and we show the ' +
      'steps.',
    h1: 'Shared hosting', h2: 'Cloud hosting', h3: 'Your own server',
    h4: 'A site builder',
    d_steps: 'Your steps',
    h1s1: 'Open your hosting control panel.',
    h1s2: 'Upload the website files ' +
      'to the public folder.',
    h1s3: 'Point your domain to the host.',
    h2s1: 'Create a new site in your cloud account.', h2s2: 'Upload the ' +
      'website files.',
    h2s3: 'Connect your domain and switch on the secure link.',
    h3s1: 'Copy the files to your server.', h3s2: 'Set the public folder in ' +
      'the server settings.',
    h3s3: 'Point your domain to the server.',
    h4s1: 'Open your site builder and start an empty site.',
    h4s2: 'Import the ' +
      'files and images.',
    h4s3: 'Connect your domain.',
    d_help: 'Need a hand? Our team can set it up with you.', d_help_go: 'Ask ' +
      'for help',
    d_em_t: 'Your files are not ready yet',
    d_em_p: 'They appear here when you ' +
      'approve your content.',
    d_em_go: 'Approve content',
  },
  ar: {
    d_t: 'موقعك جاهز', d_s: 'نزّل ملفاتك، ثم اختر أين سيُستضاف.',
    d_files: 'ملفاتك', d_dl: 'نزّل', d_dl_all: 'نزّل كل شيء',
    d_f1: 'ملفات الموقع', d_f2: 'الصور وحزمة الهوية', d_f3: 'مستند المحتوى',
    d_ready: 'جاهز', d_prep: 'قيد التجهيز',
    d_host: 'أين سيُستضاف؟', d_host_s: 'اختر الاستضافة ونعرض لك الخطوات.',
    h1: 'استضافة مشتركة', h2: 'استضافة سحابية', h3: 'خادمك الخاص',
    h4: 'منصة بناء المواقع',
    d_steps: 'خطواتك',
    h1s1: 'افتح لوحة تحكم الاستضافة.', h1s2: 'ارفع ملفات الموقع إلى المجلد ' +
      'العام.',
    h1s3: 'اربط نطاقك بالاستضافة.',
    h2s1: 'أنشئ موقعاً جديداً في حسابك السحابي.', h2s2: 'ارفع ملفات الموقع.',
    h2s3: 'اربط نطاقك وفعّل الرابط الآمن.',
    h3s1: 'انسخ الملفات إلى خادمك.', h3s2: 'حدّد المجلد العام في إعدادات ' +
      'الخادم.',
    h3s3: 'اربط نطاقك بالخادم.',
    h4s1: 'افتح منصة البناء وابدأ موقعاً فارغاً.', h4s2: 'استورد الملفات ' +
      'والصور.',
    h4s3: 'اربط نطاقك.',
    d_help: 'تحتاج مساعدة؟ يستطيع فريقنا إعداده معك.', d_help_go: 'اطلب ' +
      'المساعدة',
    d_em_t: 'ملفاتك ليست جاهزة بعد', d_em_p: 'تظهر هنا عندما تعتمد محتواك.',
    d_em_go: 'اعتمد المحتوى',
  },
};

export default {
  ring: { stage: 6.6 / 7, concepts: 1, rounds: 0, clock: 0 },
  render() {
    const t = ctx.t, s = ctx.state;
    const head = `<div class="chead"><div><h1 class="title">${t('d_t')}</h1>
      <div class="mid sm">${t('d_s')}</div></div><div class="miniring"
      data-ring></div></div>`;
    if (s === 'loading') return head + `<div aria-busy="true">${skel([[56],
      [56], [56]])}</div>`;
    if (s === 'empty') return head + block('empty', 'download', t('d_em_t'),
      t('d_em_p'), pill(t('d_em_go'), 'approvals'));
    if (s === 'error') return head + block('error', 'alert', t('err_t'),
      t('err_p'), pill(t('retry'), 'delivery', 'quiet', 'refresh'));
    const off = s === 'offline' ? `<div class="banner">${t('off_t')}
      <span class="mid"> ${t('off_p')}</span></div>` : '';
    const files = [1, 2, 3].map((n) => `<li class="frow"><span>${t('d_f' + n)}
      </span><button class="dlbtn press" type="button"
        aria-label="${t('d_dl')}">
      ${icon('download')}<span>${t('d_dl')}</span></button></li>`).join('');
    const hosts = [1, 2, 3, 4].map((n) => `<button class="hostbtn press${n === 1
      ? ' on' : ''}" type="button"
        data-h="${n}">${t('h' + n)}</button>`).join('');
    return head + off + `<div class="dgrid"><section data-in><h2 class="cap
      mid">
      ${t('d_files')}</h2><ul class="files">${files}</ul>
      ${pill(t('d_dl_all'), '', 'main', 'download')}</section>
      <section data-in><h2 class="cap mid">${t('d_host')}</h2>
      <p class="mid sm">${t('d_host_s')}</p><div class="hosts" role="tablist">
      ${hosts}</div><h2 class="cap mid">${t('d_steps')}</h2>
      <ol class="steps" id="steps"></ol><p class="mid sm">${t('d_help')}</p>
      ${pill(t('d_help_go'), 'support', 'quiet')}</section></div>`;
  },
  bind(root) {
    const ol = root.querySelector('#steps');
    if (!ol) return;
    const show = (h) => {
      ol.innerHTML = [1, 2, 3].map((i) => `<li><b class="num">${ctx.n(i)}</b>
        <span>${ctx.t('h' + h + 's' + i)}</span></li>`).join('');
      root.querySelectorAll('.hostbtn').forEach((b) =>
        b.classList.toggle('on', b.dataset.h === String(h)));
    };
    root.querySelectorAll('.hostbtn').forEach((b) =>
      b.addEventListener('click', () => show(b.dataset.h)));
    show(1);
  },
};
