// The targets that are components: React, Next (client component), Vue,
// Svelte and a Framer code component. The runtime is inlined in each,
// so a file stands alone. `@ts-nocheck` is on the file because the
// runtime is plain JavaScript.
import { RUNTIME_SOURCE } from "./runtime";
import { sceneLiteral } from "./scene";
import { forComment, indent, pascal } from "./names";
import type { EmbedFile, EmbedOptions, EmbedScene } from "./types";

const STYLE = `{ position: "relative", overflow: "hidden", width: "100%",
  height: "100%" }`;
const PROPS = "scale, dpi, fps, lazyLoad, production";

export function reactTarget(s: EmbedScene, _o: EmbedOptions,
  next = false): EmbedFile[] {
  const n = pascal(s.name);
  const code = `// @ts-nocheck
${next ? '"use client";\n' : ""}import { useEffect, useRef } from "react";

${RUNTIME_SOURCE}

const SCENE = ${sceneLiteral(s)};

export function ${n}({ className, ${PROPS} }) {
  const ref = useRef(null);
  useEffect(() => mfEmbed(ref.current, SCENE,
    { ${PROPS} }), [${PROPS}]);
  return <div ref={ref} className={className} style={${STYLE}} />;
}
`;
  return [{ file: `${n}.tsx`, code }];
}

export function vueTarget(s: EmbedScene): EmbedFile[] {
  const n = pascal(s.name);
  const code = `// @ts-nocheck
import { defineComponent, h, onBeforeUnmount, onMounted, ref } from "vue";

${RUNTIME_SOURCE}

const SCENE = ${sceneLiteral(s)};
const num = { type: Number, default: undefined };
const flag = { type: Boolean, default: undefined };

export default defineComponent({
  name: "${n}",
  props: { scale: num, dpi: num, fps: num, lazyLoad: flag,
    production: flag },
  setup(props) {
    const box = ref(null);
    let stop = null;
    onMounted(() => {
      const { ${PROPS} } = props;
      stop = mfEmbed(box.value, SCENE, { ${PROPS} });
    });
    onBeforeUnmount(() => stop && stop());
    return () => h("div", { ref: box, style:
      "position:relative;overflow:hidden;width:100%;height:100%" });
  },
});
`;
  return [{ file: `${n}.ts`, code }];
}

export function svelteTarget(s: EmbedScene): EmbedFile[] {
  const n = pascal(s.name);
  const nm = forComment(s.name);
  const code = `<!-- ${nm}: a WebGL2 background. -->
<script>
  import { onMount } from "svelte";
${indent(RUNTIME_SOURCE, "  ")}
  const SCENE = ${sceneLiteral(s)};
  export let scale = undefined, dpi = undefined, fps = undefined;
  export let lazyLoad = undefined, production = undefined;
  let box;
  onMount(() => mfEmbed(box, SCENE, { ${PROPS} }));
</script>

<div bind:this={box} style="position:relative;overflow:hidden;width:100%;
height:100%"></div>
`;
  return [{ file: `${n}.svelte`, code }];
}

/** A Framer code component with property controls for the options. */
export function framerTarget(s: EmbedScene, o: EmbedOptions): EmbedFile[] {
  const n = pascal(s.name);
  const code = `// @ts-nocheck
import { useEffect, useRef } from "react";
import { addPropertyControls, ControlType } from "framer";

${RUNTIME_SOURCE}

const SCENE = ${sceneLiteral(s)};

export default function ${n}(props) {
  const { style, ${PROPS} } = props;
  const ref = useRef(null);
  useEffect(() => mfEmbed(ref.current, SCENE,
    { ${PROPS} }), [${PROPS}]);
  return <div ref={ref} style={{ position: "relative",
    overflow: "hidden", width: "100%", height: "100%", ...style }} />;
}

${n}.defaultProps = { width: 480, height: 320, scale: ${o.scale},
  dpi: ${o.dpi}, fps: ${o.fps}, lazyLoad: ${o.lazyLoad},
  production: ${o.production} };

addPropertyControls(${n}, {
  scale: { type: ControlType.Number, title: "Scale", min: 0.25, max: 2,
    step: 0.25 },
  dpi: { type: ControlType.Number, title: "Pixel ratio", min: 1, max: 3,
    step: 0.5 },
  fps: { type: ControlType.Number, title: "Frame rate", min: 1, max: 120,
    step: 1 },
  lazyLoad: { type: ControlType.Boolean, title: "Lazy load" },
  production: { type: ControlType.Boolean, title: "Production" },
});
`;
  return [{ file: `${n}.tsx`, code }];
}

