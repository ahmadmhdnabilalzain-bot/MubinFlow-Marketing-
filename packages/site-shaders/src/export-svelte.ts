// Svelte export of an effect: one self-contained .svelte component,
// no library. Same box, same rules and same engine as the React and
// HTML exports; it cleans up when the component is destroyed.
import { marketingComponentName, MARKETING_MOUNT, marketingNumbersTs,
  marketingPiecesTs, type MarketingComponentModel } from "./export-react";

/** A literal that cannot close the script block it sits in. */
const js = (v: unknown): string =>
  JSON.stringify(v).replace(/</g, "\\u003c");

/** The Svelte component source for one preset. */
export function marketingSvelteSource(m: MarketingComponentModel): string {
  const cname = marketingComponentName(m.name);
  const grad = m.grad.replace(/\n/g, "").replace(/`/g, "");
  return `<!-- ${cname}: the "${m.name}" effect as a Svelte component.
  Self-contained. Shows the still first and draws live only when WebGL
  is present, no reduced-motion request, no low-power hint. Pauses off
  screen and in a hidden tab; cleans up when destroyed. -->
<script lang="ts">
  import { onMount } from "svelte";

  const VS = ${marketingPiecesTs(m.vs)};
  const FS = ${marketingPiecesTs(m.fs)};
  const COLS = ${marketingNumbersTs(m.cols)};
  const N = ${m.n};
  const STILL = ${JSON.stringify(grad)};

  /** The still shown first, instead of the gradient (a url). */
  export let poster: string | null = ${js(m.poster)};
  /** Card pictures: a 2048 px square of 4 by 3 cells, same origin. */
  export let atlas: string | null = ${js(m.atlas)};
  /** Page-scroll to shader scroll, in cards per screen height. */
  export let scrollRate = ${m.scrollRate};
  /** Widest pixel ratio drawn. */
  export let maxDpr = ${m.maxDpr};
  /** False measures the raw frame rate: no lowering, no still. */
  export let budget = ${m.budget};
  /** Draw even when a low-power hint is present. */
  export let force = ${m.force};
  let className = "";
  export { className as class };

  let box: HTMLDivElement;
${MARKETING_MOUNT.replace(/^/gm, "  ")}

  onMount(() => mfMount(box, { vs: VS, fs: FS, cols: COLS, n: N, atlas,
    scrollRate, maxDpr, budget, force }));

  $: bg = poster
    ? \`center / cover no-repeat url(\${JSON.stringify(poster)
      .replace(/"/g, "'")}), \${STILL}\` : STILL;
</script>

<div bind:this={box} class={className} data-fx="still"
  style="position:relative;overflow:hidden;width:100%;height:100%;\\
background:{bg}"></div>
`;
}
