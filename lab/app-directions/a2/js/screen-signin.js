import { ctx, pill, icon } from './ui.js';

const MAIL = 'noura@atelier-nakhla.example';

export default {
  narrow: true,
  ring: { stage: 0, concepts: 0, rounds: 0, clock: 0 },
  render() {
    const t = ctx.t, st = ctx.state, code = ctx.q.get('step') === 'code'
      || st === 'error';
    return `<div class="si">
  <div data-in class="cap mid">${t('si_k')}</div>
  <h1 data-in class="display">${code ? t('co_t') : t('si_t')}</h1>
  ${code ? codeStep(t, st) : mailStep(t, st)}</div>`;
  },
  bind(root) {
    const t = ctx.t;
    const f = root.querySelector('#mailf');
    if (f) f.onsubmit = (e) => {
      e.preventDefault();
      const v = f.mail.value.trim(), er = root.querySelector('#err');
      if (!navigator.onLine || ctx.state === 'offline') {
        er.textContent = t('si_off'); er.hidden = false; return;
      }
      if (!/^\S+@\S+\.\S+$/.test(v)) {
        f.mail.setAttribute('aria-invalid', 'true');
        er.textContent = t('si_bad'); er.hidden = false; return;
      }
      ctx.q.set('step', 'code'); location.search = ctx.q.toString();
    };
    const boxes = [...root.querySelectorAll('.otp input')];
    boxes.forEach((b, i) => {
      b.oninput = () => {
        b.value = b.value.replace(/\D/g, '').slice(-1);
        if (b.value && boxes[i + 1]) boxes[i + 1].focus();
        if (boxes.every((x) => x.value)) ctx.go('home');
      };
    });
    const back = root.querySelector('#back');
    if (back) back.onclick = () => {
      ctx.q.delete('step'); ctx.q.delete('state');
      location.search = ctx.q.toString();
    };
  },
};

function mailStep(t, st) {
  return `<p data-in class="mid lead">${t('si_p')}</p>
  <form data-in id="mailf" class="form" novalidate>
    <label class="fl"><span class="mid sm">${t('si_mail')}</span>
    <input class="inp" name="mail" type="email" dir="ltr" autocomplete="email"
      placeholder="${t('si_ph')}" ${st === 'invalid' ? 'value="noura@atelier"'
      : ''}></label>
    <p id="err" class="err sm" role="alert" ${st === 'invalid' || st ===
      'offline' ? '' : 'hidden'}>${st === 'offline' ? t('si_off') :
      t('si_bad')}</p>
    <button class="pillbtn main press" type="submit"><span>${t('si_send')}
    </span>${icon('arrow', 'flip')}</button>
    <p class="lo sm">${t('si_fine')}</p></form>`;
}

function codeStep(t, st) {
  const fill = st === 'error' ? '482917' : '48';
  const boxes = [0, 1, 2, 3, 4, 5].map((i) => `<input class="inp" inputmode=
    "numeric" maxlength="1" value="${fill[i] || ''}"
      aria-label="${ctx.n(i + 1)}"
    ${st === 'error' ? 'aria-invalid="true"' : ''}>`).join('');
  return `<p data-in class="mid">${t('co_p')} <b class="hi ltr">${MAIL}</b></p>
  <div data-in class="otp" dir="ltr">${boxes}</div>
  <p class="err sm" role="alert"
    ${st === 'error' ? '' : 'hidden'}>${t('co_bad')}
  </p><p class="lo sm">${t('co_wait').replace('{n}', ctx.n(30))}</p>
  <button id="back" class="quietlink press" type="button">${t('co_back')}
  </button>`;
}
