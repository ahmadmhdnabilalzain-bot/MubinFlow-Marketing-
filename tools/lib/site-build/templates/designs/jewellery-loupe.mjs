// Jewellery: a cut stone turns in the dark beside the words, and the
// first section sets the detail inside a jeweller's loupe.
export default {
  id: 'jewellery-loupe', trade: 'jewellery', name: 'Under the loupe',
  idea: 'A cut stone turns in velvet dark; a loupe ring frames the '
    + 'detail.',
  why: 'gold and bridal buyers in the UAE read detail and ask in person',
  not: 'the shop has no good photographs and sells by weight alone',
  direction: 'editorial', ground: 'dark', hero: 'type',
  palette: ['0b0a0d', 'f3ede2', 'd4ab62'], brand: 'Sample Jewels',
  scene: { block: 'shader-fabric', props: { shader: 'folded-silk',
    speed: 0.4, intensity: 0.7, colour1: '#1a1206',
    colour2: '#6e5326' } },
  cta: { en: 'Ask about a piece', ar: 'اسأل عن قطعة' },
  lead: {
    en: ['Read the stone before you choose',
      'Sample words. Sets for weddings, Eid and every day, shown to you '
      + 'under the glass.'],
    ar: ['تأمَّل الحجر قبل أن تختار',
      'نص نموذجي. أطقم للأعراس والعيد ولكل يوم، تُعرض عليك تحت العدسة.'],
  },
  sections: [{ layout: 'prose',
    html: '<div class="x-loupe"><div class="x-ring"></div>'
      + '<div class="x-facet"></div><div class="x-glint"></div></div>'
      + '<div class="x-text">{{h}}{{lead}}{{more}}{{list}}</div>',
    en: ['Three things we show you',
      'Sample words. Each piece is turned slowly, so you see it from '
      + 'every side.', '- How the stone is set',
      '- The mark stamped on the gold', '- How the clasp closes'],
    ar: ['ثلاثة أمور نُريك إياها',
      'نص نموذجي. ندير كل قطعة ببطء لتراها من كل جانب.',
      '- كيف ثُبِّت الحجر', '- الدمغة على الذهب', '- كيف يُغلق المشبك'],
  }, { layout: 'rows',
    en: ['Care after you leave', 'Sample words.', '- Cleaning by hand',
      '- Sizing a ring', '- Checking the claws'],
    ar: ['عناية بعد الشراء', 'نص نموذجي.', '- تنظيف يدوي',
      '- ضبط مقاس الخاتم', '- فحص مخالب التثبيت'],
  }, { layout: 'faq',
    en: ['Before you visit', '### Can I bring my own stone?',
      'Sample answer. Bring it in and we will look at it with you.',
      '### Do you make to order?', 'Sample answer. Yes, from a drawing.'],
    ar: ['قبل زيارتك', '### هل يمكنني إحضار حجري؟',
      'إجابة نموذجية. أحضره وسننظر فيه معك.', '### هل تصنعون حسب الطلب؟',
      'إجابة نموذجية. نعم، انطلاقًا من رسم.'],
  }],
  css: `
.hero .scene>canvas{opacity:.55}
.hero .lede{color:var(--ink)}
.hero .wrap{min-block-size:34rem;align-content:center}
.hero h1{max-inline-size:9ch;font-size:clamp(2.8rem,8vw,7rem)}
.hero .lede{max-inline-size:34ch}
.x-loupe{position:relative;inline-size:min(100%,26rem);aspect-ratio:1;
margin-inline:auto;perspective:900px;
overflow:clip;border-radius:50%}
.x-ring,.x-facet,.x-glint{position:absolute;border-radius:50%}
.x-ring{inset:0;border:10px solid var(--accent);
border-block-start-color:var(--ink);background:radial-gradient(circle at
40% 30%,var(--raised),var(--bg) 70%)}
.x-facet{inset:18%;border-radius:0;clip-path:polygon(50% 0,100% 35%,
82% 100%,18% 100%,0 35%);background:conic-gradient(from 20deg,
var(--accent),var(--ink),var(--accent),var(--bg),var(--accent),
var(--ink),var(--accent))}
.x-glint{inset:8% 45% 62% 14%;background:radial-gradient(closest-side,
var(--ink),transparent);opacity:.55}
.x-text ul{padding:0;list-style:none}
.x-text li{padding-block:1rem;font-size:1.25rem;
border-block-end:0.5px solid var(--line)}
.own .wrap{display:grid;gap:clamp(2rem,6vw,6rem);align-items:center}
@media(min-width:56rem){.own .wrap{grid-template-columns:1fr 1fr}}
@media(prefers-reduced-motion:no-preference){
@supports (animation-timeline:view()){
.x-facet{animation:x-turn linear both;animation-timeline:view()}
.x-glint{animation:x-glint linear both;animation-timeline:view()}}}
@keyframes x-turn{from{transform:rotateY(-55deg) rotate(-20deg)}
to{transform:rotateY(55deg) rotate(20deg)}}
@keyframes x-glint{from{transform:translate(0,0)}
to{transform:translate(180%,120%)}}
`,
};
