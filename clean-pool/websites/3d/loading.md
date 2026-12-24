# 3D: Loading order, first frame, and no 3D at all

## D9. Loading order and the first frame
1. HTML words, action and a poster first; they never wait for 3D (B27).
2. Then modules, light file, model. Show the real percentage on the
   poster if the file is over about 500 KB.
3. `await renderer.compileAsync(scene, camera)`, draw one frame, THEN
   hide the poster. This avoids a first-frame stall and a black flash.
4. Under `try`: any failure keeps the poster with plain words (D18,
   below) and logs the error.
5. A page further down loads three only when its section comes near
   (`IntersectionObserver`, `rootMargin:'600px'`) with `import()`.

## D18. No 3D, and lost context
```js
try { /* build the scene */ } catch (err) {
  console.error(err);                      // say it, never silent
  poster.textContent = '';  // then put the real picture and a sentence
}
canvas.addEventListener('webglcontextlost', () => {
  poster.hidden = false; /* words: reload to see it again */ });
```
Ran with WebGL switched off: the words stayed and the poster spoke. The
poster is a real photograph or a render of the same model, with `alt`.

The poster: screenshot your own finished scene, once at each size, and
again for Arabic, whose layout is mirrored.
