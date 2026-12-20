/* Studio-floor activity stream: MF.stream(el, items, opts). */
(function () {
  MF.streamItem = function (it) {
    return '<li class="ev' + (it.now ? ' now' : '') + '"><span class="ev-i">' +
      MF.icon(MF.seat(it.s)) + '</span><div><b>' + MF.seatName(it.s) +
      '</b><p>' + it.txt + '</p><time class="k">' + it.when + '</time></div></li>';
  };
  MF.stream = function (ul, items) {
    ul.innerHTML = items.map(MF.streamItem).join('');
    MF.$$('.ev', ul).forEach(function (e, i) {
      e.style.setProperty('--i', i); e.classList.add('rise');
    });
  };
  MF.push = function (ul, it, max) {
    ul.insertAdjacentHTML('afterbegin', MF.streamItem(it));
    var first = ul.firstElementChild;
    first.classList.add('rise');
    MF.$$('.ev.now', ul).forEach(function (e) {
      if (e !== first) e.classList.remove('now');
    });
    while (max && ul.children.length > max) ul.lastElementChild.remove();
  };
})();
