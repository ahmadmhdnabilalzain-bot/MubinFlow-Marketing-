import { ctx, pill, status, jump, track, skel, block } from './ui.js';

export default {
  ring: { stage: 2.5 / 7, concepts: 3 / 5, rounds: 0, clock: 0 },
  render() {
    const t = ctx.t, s = ctx.state;
    if (s === 'loading') return loading();
    if (s === 'empty') return block('empty', 'orders', t('home_em_t'),
      t('home_em_p'), pill(t('start'), 'signin'));
    if (s === 'error') return block('error', 'alert', t('err_t'),
      t('err_p'), pill(t('retry'), 'home', 'quiet', 'refresh'));
    const off = s === 'offline' ? `<div class="banner">${t('off_t')}`
      + `<span class="mid"> ${t('off_p')}</span></div>` : '';
    return off + `<div class="home">
  <div class="homecol">
    <div data-in><div class="mid lead">${t('hi')}</div>
    <h1 class="display">${t('home_t')}</h1>
    <div class="lo sm meta">${t('home_meta')}</div></div>
    <div data-in class="where"><div class="hi">${t('where')}</div>
    ${track([t('ph1'), t('ph2'), t('ph3'), t('ph4')], 1, .35)}</div>
    <div data-in class="acts">${pill(t('pick'), 'concepts')}
    ${pill(t('see'), 'progress', 'quiet')}</div>
    <div data-in>${status(t('st_wait'), t('st_wait_s'))}</div>
    <div data-in class="jumps"><div class="hi">${t('jump')}</div>
    <div class="jgrid">${jump(t('j_wait'), 1, 'concepts')}
    ${jump(t('j_msg'), 2, 'chat')}</div></div>
  </div>
  <div class="ringwin">
    <div class="ringarea" data-ring></div>
    <div class="legend">${legend(t)}</div>
    <div class="livel" data-in><i class="dot"></i><span>${t('live')}</span>
    </div>
  </div></div>`;
  },
};

function legend(t) {
  const rows = [['lg_stage', 'lg_stage_v', 1], ['lg_con', 'lg_con_v', 1],
    ['lg_rev', 'lg_rev_v', 0], ['lg_clk', 'lg_clk_v', 0]];
  return rows.map(([a, b, on]) => `<div class="lrow"><i class="dot${on ? ''
    : ' off'}"></i><span class="mid">${t(a)}</span>`
    + `<span class="hi num">${t(b)}</span></div>`).join('');
}

function loading() {
  return `<div class="home"><div class="homecol" aria-busy="true"
    aria-label="${ctx.t('loading')}">${skel([[22, '40%'], [56, '70%'],
    [14, '55%'], [4], [44], [60], [80]])}</div><div class="ringwin"><div
      class="ringarea" data-ring></div></div></div>`;
}
