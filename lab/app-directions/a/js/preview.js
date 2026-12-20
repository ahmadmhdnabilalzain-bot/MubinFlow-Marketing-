/* Website preview: a small HTML site scaled into a device frame. */
(function () {
  MF.add({}, {});
  var T = {
    en: { logo: 'Atelier Nakhla', nav: ['Collection', 'Our story', 'Visit'],
      cta: 'Book a consultation', eye: 'Perfumery · Dubai',
      h1: 'Fragrance, composed like a <i>poem.</i>',
      p: 'Small-batch oud and floral blends, made to be worn and remembered.',
      b1: 'Explore the collection', b2: 'Our story', sec: 'The collection',
      items: [['Oud Majlis', 'Smoked oud, saffron'],
        ['Nakhla Bloom', 'Jasmine, date blossom'],
        ['Amber Hour', 'Amber, warm cedar']], foot: 'Atelier Nakhla, Dubai' },
    ar: { logo: 'أتيليه نخلة', nav: ['المجموعة', 'قصّتنا', 'زيارتنا'],
      cta: 'احجز استشارة', eye: 'دار عطور · دبي',
      h1: 'عطرٌ يُنسج كما <i>تُنسج القصيدة.</i>',
      p: 'تشكيلات صغيرة من العود والأزهار، صُنعت لتُلبَس وتُتذكَّر.',
      b1: 'اكتشف المجموعة', b2: 'قصّتنا', sec: 'المجموعة',
      items: [['عود المجلس', 'عود مدخّن، زعفران'],
        ['زهرة النخلة', 'ياسمين، زهر النخيل'],
        ['ساعة العنبر', 'عنبر، أرز دافئ']], foot: 'أتيليه نخلة، دبي' }
  };
  var BOTTLE = '<svg viewBox="-50 -110 100 180" aria-hidden="true">' +
    '<g fill="#d9a233"><rect x="-14" y="-96" width="28" height="30" ' +
    'rx="4"/><rect x="-8" y="-66" width="16" height="14"/>' +
    '<rect x="-40" y="-52" width="80" height="112" rx="22"/></g></svg>';
  MF.site = function (lang, mobile) {
    var t = T[lang];
    return '<div class="site' + (mobile ? ' m' : '') + '" lang="' + lang +
      '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">' +
      '<nav><b class="lg">' + t.logo + '</b><span class="nv">' +
      t.nav.map(function (x) { return '<a>' + x + '</a>'; }).join('') +
      '</span><a class="bt">' + t.cta + '</a></nav>' +
      '<header class="hero"><div class="tx"><p class="ey">' + t.eye +
      '</p><h2>' + t.h1 + '</h2><p class="lede">' + t.p + '</p>' +
      '<p><a class="bt">' + t.b1 + '</a><a class="bt o">' + t.b2 +
      '</a></p></div><div class="arch">' + BOTTLE + '</div></header>' +
      '<section class="col"><h3>' + t.sec + '</h3><div class="cards">' +
      t.items.map(function (i, n) {
        return '<div class="card c' + n + '"><span class="im"></span><b>' +
          i[0] + '</b><small>' + i[1] + '</small></div>';
      }).join('') + '</div></section><footer>' + t.foot + '</footer></div>';
  };
  MF.mount = function (vp, sw, lang, mobile) {
    sw.innerHTML = MF.site(lang, mobile);
    sw.dir = lang === 'ar' ? 'rtl' : 'ltr';
    var site = sw.firstChild, w = mobile ? 390 : 1200;
    var s = vp.clientWidth / w;
    site.style.setProperty('--s', s);
    sw.style.height = site.offsetHeight * s + 'px';
  };
})();
