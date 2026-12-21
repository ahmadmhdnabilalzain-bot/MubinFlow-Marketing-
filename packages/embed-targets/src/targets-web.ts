// The targets that are plain markup: a script embed, a Webflow code
// embed and a self-hosted scene file with its loader.
import { RUNTIME_SOURCE } from "./runtime";
import { sceneLiteral } from "./scene";
import { forComment, slug } from "./names";
import type { EmbedFile, EmbedOptions, EmbedScene } from "./types";

const BOX = "position:relative;overflow:hidden;width:100%;";

export function htmlTarget(s: EmbedScene, o: EmbedOptions): EmbedFile[] {
  const id = `mf-${slug(s.name)}`;
  const nm = forComment(s.name);
  const code = `<!-- ${nm}: a WebGL2 background. Paste where it should
show; it loads when it scrolls into view. -->
<div id="${id}" style="${BOX}height:100%;min-height:320px"></div>
<script>
${RUNTIME_SOURCE}
mfEmbed(document.getElementById("${id}"), ${sceneLiteral(s)},
  ${JSON.stringify(o)});
</script>
`;
  return [{ file: `${slug(s.name)}.html`, code }];
}

/** For a Webflow Embed element. The options are data attributes, so a
 * designer changes them in the element settings, not in the code. */
export function webflowTarget(s: EmbedScene, o: EmbedOptions): EmbedFile[] {
  const id = slug(s.name);
  const attrs = `data-scale="${o.scale}" data-dpi="${o.dpi}" `
    + `data-fps="${o.fps}" data-lazy-load="${o.lazyLoad}" `
    + `data-production="${o.production}"`;
  const num = (k: string) => `b.dataset.${k} ? +b.dataset.${k} : undefined`;
  const flag = (k: string) =>
    `b.dataset.${k} ? b.dataset.${k} !== "false" : undefined`;
  const nm = forComment(s.name);
  const code = `<!-- ${nm}: paste into a Webflow Embed element. Change the
data attributes to change the options; add more boxes with the same
data-mf-embed to reuse it. -->
<div data-mf-embed="${id}" ${attrs}
  style="${BOX}min-height:320px"></div>
<script>
(function () {
${RUNTIME_SOURCE}
var scene = ${sceneLiteral(s)};
document.querySelectorAll('[data-mf-embed="${id}"]').forEach(function (b) {
  mfEmbed(b, scene, { scale: ${num("scale")},
    dpi: ${num("dpi")}, fps: ${num("fps")},
    lazyLoad: ${flag("lazyLoad")},
    production: ${flag("production")} });
});
})();
</script>
`;
  return [{ file: `${id}.webflow.html`, code }];
}

/** The scene as a JSON file to host, and a loader that fetches it. */
export function jsonTarget(s: EmbedScene, o: EmbedOptions): EmbedFile[] {
  const id = slug(s.name);
  const box = `${BOX}height:100%;min-height:320px`;
  const loader = `<div id="mf-${id}" style="${box}"></div>
<script>
${RUNTIME_SOURCE}
fetch("/${id}.scene.json").then(function (r) { return r.json(); })
  .then(function (scene) {
    mfEmbed(document.getElementById("mf-${id}"), scene,
      ${JSON.stringify(o)});
  });
</script>
`;
  return [{ file: `${id}.scene.json`, code: sceneLiteral(s, 1) + "\n" },
    { file: `${id}.loader.html`, code: loader }];
}
