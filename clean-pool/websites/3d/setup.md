# 3D: Setting three.js up with no build step

## D2. Set up, with no build step
```html
<script type="importmap">{"imports":{
"three":"./three/build/three.module.js",
"three/addons/":"./three/examples/jsm/"}}</script>
<section class="stage"><canvas role="img" aria-label="..." tabindex="0">
</canvas><div class="poster">...</div><div class="words">...</div></section>
<script type="module">import * as THREE from 'three';</script>
```
`.stage{position:relative;height:100svh}` and canvas and poster fill it
(`position:absolute;inset:0;width:100%;height:100%`). Words are real HTML
over the canvas with `pointer-events:none`. Serve over HTTP: modules and
models do not load from `file://`. In a bundled project import the same
paths and let it minify.
