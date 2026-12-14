import { applyLang } from './lang.js';
import { mountMark } from './mark.js';

// Tag grounds for grain, and stagger the first-paint entrance.
function prepare() {
  document.querySelectorAll('.sec, .top, .demo-ground')
    .forEach((el) => el.classList.add('tex'));
  document.querySelectorAll('.top, .sec-head > *').forEach((el, i) => {
    el.classList.add('enter');
    el.style.setProperty('--i', i % 5);
  });
  document.querySelectorAll('.card, .sg, .mod, .row .pair').forEach((el) => {
    const shaped = el.matches('.art, .m-arch, .m-bite');
    el.classList.add(shaped ? 'reveal-lite' : 'reveal');
  });
}

if (new URLSearchParams(location.search).has('still')) {
  document.documentElement.classList.add('still');
}
applyLang();
prepare();
mountMark();
window.__ready = true;
