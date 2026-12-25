# Words that arrive in parts, with Arabic kept joined

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

When: one headline, once. **Arabic is split by word, never by letter.**
Never fly letters in (`choose.md`): the parts rise half a line, once.
By letter, our run broke the joining between letters, and the line came
out about a fifth wider. Latin may go by letter.

```js
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const seg=new Intl.Segmenter(undefined,{granularity:'grapheme'});
for(const h of document.querySelectorAll('[data-by]')){
  const text=h.textContent,words=text.split(' ');let n=0;
  h.setAttribute('aria-label',text);h.textContent='';
  words.forEach((w,wi)=>{
    const word=document.createElement('span');word.className='p';
    word.setAttribute('aria-hidden','true');
    const byWord=h.dataset.by==='word';
    const bits=byWord?[w]:[...seg.segment(w)].map(s=>s.segment);
    for(const b of bits){const s=document.createElement('span');
      s.className='p';s.textContent=b;word.append(s);
      if(!calm)s.animate([{translate:'0 .5em',opacity:.2},
        {translate:'0 0',opacity:1}],{duration:600,
        delay:(n++)*(byWord?110:35),fill:'backwards',
        easing:'cubic-bezier(.2,.8,.2,1)'});}
    h.append(word,wi<words.length-1?' ':'');});}
```
Put `data-by` on any heading (`h1` too).
`.p{display:inline-block}`. Mark Arabic: `<h2 dir=rtl lang=ar data-by=word>`.

- Each word is its own box, so a line never breaks inside a word.
- The heading keeps its whole text for a reader (`aria-label`); the
  pieces are hidden from it. Use it on headings only, not body text.
- The Arabic words are real, checked words (B23).
- Set Arabic line height about 1.5 so dots and marks are not crowded.
- Under 1.5 s in all, or people wait for the sentence.

Seen: Latin came letter by letter, Arabic word by word from the right,
joined; the letter-by-letter Arabic line shown for proof was broken.
